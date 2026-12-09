import { MongoClient, ObjectId } from "mongodb";
import { rssItems, htmlToText, decodeEntities, clip, parseDate } from "@/lib/opportunities/parse";
import { DZ_SOURCES, type DzSource } from "./sources";
import { classifyDz } from "./classify";
import { analyzeAnnouncement, type MathVerdict } from "./analyze";
import { dzGetText, dzGetJson } from "./http";
import { sortNewsByExpiry } from "./extract-details";

const ANALYZER_VERSION = 6;

export type DzMathProgram = {
  faculty?: string;
  department?: string;
  field: string;
  branch: string;
  specialty: string;
  seats: number;
  chair?: string;
  exams?: Array<{ label: string; subject: string; coef: number; duration: string; time?: string }>;
};

export type DzNews = {
  _id?: ObjectId;
  sourceUrl: string; title: string; sourceId: string; university: string; wilaya?: string;
  publishedAt: string; deadline: string; mathSpecific: boolean; registration: boolean;
  hidden: boolean; closed?: boolean; manualHidden?: boolean; editorial?: boolean; firstSeenAt: Date; lastSeenAt: Date;
  verdict?: MathVerdict; evidence?: string; official?: boolean; analyzedAt?: Date; analyzerVersion?: number;
  pdfUrls?: string[]; registrationUrl?: string; registrationStart?: string; registrationEnd?: string;
  examDate?: string; specialties?: string[]; summaryText?: string;
  mathProgram?: DzMathProgram[];
  timeline?: Array<{ date: string; step: string }>;
  eligibility?: string[];
  notes?: string[];
};
type Raw = { title: string; link: string; date: string; excerpt: string; body?: string };

let client: MongoClient | undefined;
export async function newsCol() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is required");
  client ??= new MongoClient(uri);
  const col = client.db().collection<DzNews>("dz_phd_news");
  await col.createIndex({ sourceUrl: 1 }, { unique: true });
  return col;
}

async function fetchTelegram(s: DzSource): Promise<Raw[]> {
  const html = await dzGetText(s.base, 15_000);
  const out: Raw[] = [];
  for (const blk of html.split("tgme_widget_message_wrap").slice(1)) {
    const link = blk.match(/tgme_widget_message_date" href="([^"]+)"/)?.[1];
    const textHtml = blk.match(/tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/)?.[1];
    if (!link || !textHtml) continue;
    const text = htmlToText(textHtml.replace(/<br\s*\/?>/gi, "\n"));
    const title = text.split(/\n/).map((x) => x.trim()).find((x) => x.length > 8)?.slice(0, 200) ?? "";
    const date = blk.match(/<time datetime="([^"]+)"/)?.[1]?.slice(0, 10) ?? "";
    if (title) out.push({ title, link: decodeEntities(link), date, excerpt: text, body: text });
  }
  return out;
}

const MIN_DATE = "2026-01-01";
type WpPost = { link: string; date: string; title: { rendered: string }; excerpt?: { rendered: string } };

function extractHtmlLinks(html: string, page: string): Raw[] {
  const out: Raw[] = [];
  for (const m of html.matchAll(/<a\b[^>]+href="([^"#]+)"[^>]*>([\s\S]{1,4000}?)<\/a>/gi)) {
    let link = "";
    try { link = new URL(decodeEntities(m[1]).replace(/ /g, "%20"), page).toString(); } catch { continue; }
    let title = htmlToText(m[2]).replace(/\s+/g, " ").trim();
    if (title.length < 12 && /(doctorat|concours|دكتوراه)/i.test(link)) {
      title = decodeURIComponent(link.split("/").filter(Boolean).pop() || "").replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim();
    }
    if (title.length < 12) continue;
    out.push({ title: clip(title, 220), link, date: "", excerpt: "" });
  }
  return out;
}

async function fetchRaw(s: DzSource): Promise<Raw[]> {
  if (s.type === "telegram") return fetchTelegram(s);
  if (s.type === "rss") {
    const items = rssItems(await dzGetText(s.base, 15_000, "application/xml,text/xml,*/*"));
    return items.map((i) => ({ title: i.title, link: i.link, date: i.pubDate ? new Date(i.pubDate).toISOString().slice(0, 10) : "", excerpt: htmlToText(i.description) }));
  }
  try {
    const fields = "_fields=link,date,title,excerpt";
    const after = `after=${MIN_DATE}T00:00:00`;
    const urls = [
      `${s.base}/wp-json/wp/v2/posts?per_page=30&${after}&${fields}`,
      `${s.base}/wp-json/wp/v2/posts?per_page=25&${after}&search=doctorat&${fields}`,
      `${s.base}/wp-json/wp/v2/posts?per_page=25&${after}&search=${encodeURIComponent("دكتوراه")}&${fields}`,
    ];
    const seen = new Map<string, Raw>();
    const first = await dzGetJson<WpPost[]>(urls[0], 12_000);
    if (Array.isArray(first)) {
      const rest = await Promise.all(urls.slice(1).map((u) => dzGetJson<WpPost[]>(u, 12_000).catch(() => [] as WpPost[])));
      for (const list of [first, ...rest]) {
        if (!Array.isArray(list)) continue;
        for (const p of list) {
          if (!p?.link || seen.has(p.link)) continue;
          seen.set(p.link, { title: htmlToText(p.title?.rendered ?? ""), link: p.link, date: p.date?.slice(0, 10) ?? "", excerpt: htmlToText(p.excerpt?.rendered ?? "") });
        }
      }
      if (seen.size) return [...seen.values()];
    }
  } catch {}
  const seen = new Map<string, Raw>();
  for (const path of ["/feed", "/feed/", "/rss", "/?format=feed&type=rss"]) {
    try {
      const items = rssItems(await dzGetText(`${s.base}${path}`, 12_000, "application/xml,text/xml,*/*"));
      if (items.length) {
        for (const i of items) {
          if (i.link && !seen.has(i.link)) {
            seen.set(i.link, { title: i.title, link: i.link, date: i.pubDate ? new Date(i.pubDate).toISOString().slice(0, 10) : "", excerpt: htmlToText(i.description) });
          }
        }
        break;
      }
    } catch {}
  }
  const pagesToVisit = [...(s.pages ?? [s.base])];
  const visited = new Set<string>();
  const baseHost = new URL(s.base).hostname;
  for (let idx = 0; idx < pagesToVisit.length && idx < 4; idx++) {
    const page = pagesToVisit[idx];
    if (visited.has(page)) continue;
    visited.add(page);
    try {
      const html = await dzGetText(page, 12_000);
      const links = extractHtmlLinks(html, page);
      for (const r of links) {
        if (!seen.has(r.link)) seen.set(r.link, r);
        // Auto-discover up to 2 internal actualités / doctorat index pages from the homepage
        if (idx === 0 && pagesToVisit.length < 4 && /(actualit|news|doctorat|post-grad|إعلانات|أخبار)/i.test(r.link)) {
          try {
            const u = new URL(r.link);
            if (u.hostname === baseHost && !/\.(pdf|jpg|png|zip)$/i.test(u.pathname) && !pagesToVisit.includes(r.link)) {
              pagesToVisit.push(r.link);
            }
          } catch {}
        }
      }
    } catch {}
  }
  return [...seen.values()];
}

export async function runDzHarvest(deadlineMs = 50_000, maxAnalyses = 50) {
  const col = await newsCol();
  const started = Date.now();
  const report: Record<string, string> = {};
  let added = 0;
  let analyses = 0;
  const today = new Date();
  await Promise.race([
    Promise.all(DZ_SOURCES.map(async (s) => {
      try {
        const raw = await Promise.race([
          fetchRaw(s),
          new Promise<Raw[]>((_, rej) => setTimeout(() => rej(new Error("timeout")), Math.max(5_000, deadlineMs - (Date.now() - started)))),
        ]);
        let kept = 0;
        for (const r of raw) {
          const v = classifyDz(r.title, r.excerpt, !!r.date);
          if (!v.ok) continue;
          const published = r.date || today.toISOString().slice(0, 10);
          if (published < MIN_DATE) continue;
          const existing = await col.findOne({ sourceUrl: r.link }, { projection: { analyzedAt: 1, manualHidden: 1, editorial: 1, analyzerVersion: 1 } });
          const official = s.official !== false;
          const base = { lastSeenAt: today, title: clip(r.title, 220), sourceId: s.id, university: s.name, wilaya: s.wilaya, registration: v.registration, official };
          if (existing?.manualHidden || existing?.editorial) continue;
          if (existing?.analyzedAt && (existing.analyzerVersion ?? 1) >= ANALYZER_VERSION) {
            await col.updateOne({ sourceUrl: r.link }, { $set: { lastSeenAt: today, wilaya: s.wilaya } });
            kept++;
            continue;
          }
          if (analyses >= maxAnalyses || Date.now() - started > deadlineMs - 8_000) continue; // continue next run
          analyses++;
          const a = await analyzeAnnouncement(r.link, r.title, {
            inlineBody: r.body,
            nationalSource: !!s.national,
            mathFaculty: !!s.mathFaculty,
          });
          // Strict: show ONLY confirmed mathematics announcements or official nationwide calendars/PROGRES notices.
          const hidden = !(a.verdict === "math" || (official && a.verdict === "national"));
          const det = a.details;
          const parsedDeadline = det?.registrationEnd || parseDate(`${r.title} ${r.excerpt}`);
          const deadline = parsedDeadline && parsedDeadline >= published ? parsedDeadline : det?.registrationEnd || "";
          const res = await col.updateOne({ sourceUrl: r.link }, {
            $set: {
              ...base,
              mathSpecific: a.verdict === "math",
              verdict: a.verdict,
              evidence: clip(a.evidence, 160),
              analyzedAt: today,
              analyzerVersion: a.ocrFailed ? 0 : ANALYZER_VERSION,
              hidden,
              deadline,
              ...(det ? {
                pdfUrls: det.pdfUrls,
                registrationUrl: det.registrationUrl,
                registrationStart: det.registrationStart,
                registrationEnd: det.registrationEnd,
                examDate: det.examDate,
                specialties: det.specialties,
                summaryText: det.summaryText,
              } : {}),
            },
            $setOnInsert: { publishedAt: published, firstSeenAt: today },
          }, { upsert: true });
          if (res.upsertedCount && !hidden) added++;
          if (!hidden) kept++;
        }
        report[s.id] = `ok:${raw.length}/${kept}`;
      } catch (e) { report[s.id] = `fail:${(e as Error).message.slice(0, 40)}`; }
    })),
    new Promise<void>((r) => setTimeout(r, deadlineMs)),
  ]);
  return { added, report, ms: Date.now() - started };
}

export async function latestDzNews(limit = 10) {
  try {
    const col = await newsCol();
    const docs = await col.find({ hidden: false, closed: { $ne: true } }).limit(50).toArray();
    return sortNewsByExpiry(docs).slice(0, limit);
  } catch { return []; }
}

export async function getDzNewsById(id: string) {
  if (!ObjectId.isValid(id)) return null;
  try {
    const col = await newsCol();
    return await col.findOne({ _id: new ObjectId(id), hidden: false });
  } catch { return null; }
}
