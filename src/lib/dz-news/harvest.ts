import { MongoClient } from "mongodb";
import { get, getJson, rssItems, htmlToText, decodeEntities, clip, parseDate } from "@/lib/opportunities/parse";
import { DZ_SOURCES, type DzSource } from "./sources";
import { classifyDz } from "./classify";

export type DzNews = {
  sourceUrl: string; title: string; sourceId: string; university: string;
  publishedAt: string; deadline: string; mathSpecific: boolean; registration: boolean;
  hidden: boolean; firstSeenAt: Date; lastSeenAt: Date;
};
type Raw = { title: string; link: string; date: string; excerpt: string };

let client: MongoClient | undefined;
export async function newsCol() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is required");
  client ??= new MongoClient(uri);
  const col = client.db().collection<DzNews>("dz_phd_news");
  await col.createIndex({ sourceUrl: 1 }, { unique: true });
  return col;
}

async function fetchRaw(s: DzSource): Promise<Raw[]> {
  try {
    const posts = await getJson<{ link: string; date: string; title: { rendered: string }; excerpt?: { rendered: string } }[]>(
      `${s.base}/wp-json/wp/v2/posts?per_page=40&_fields=link,date,title,excerpt`, 15_000);
    if (Array.isArray(posts) && posts.length)
      return posts.map((p) => ({ title: htmlToText(p.title.rendered), link: p.link, date: p.date?.slice(0, 10) ?? "", excerpt: htmlToText(p.excerpt?.rendered ?? "") }));
  } catch {}
  for (const path of ["/feed", "/feed/", "/rss"]) {
    try {
      const items = rssItems(await get(`${s.base}${path}`, 15_000, "application/xml,text/xml,*/*"));
      if (items.length) return items.map((i) => ({ title: i.title, link: i.link, date: i.pubDate ? new Date(i.pubDate).toISOString().slice(0, 10) : "", excerpt: htmlToText(i.description) }));
    } catch {}
  }
  const out: Raw[] = [];
  for (const page of s.pages ?? [s.base]) {
    try {
      const html = await get(page, 15_000);
      for (const m of html.matchAll(/<a[^>]+href="([^"#]+)"[^>]*>([\s\S]{8,300}?)<\/a>/gi)) {
        const title = htmlToText(m[2]);
        if (title.length < 12) continue;
        try { out.push({ title, link: new URL(decodeEntities(m[1]), page).toString(), date: "", excerpt: "" }); } catch {}
      }
    } catch {}
  }
  return out;
}

export async function runDzHarvest(deadlineMs = 50_000) {
  const col = await newsCol();
  const started = Date.now();
  const report: Record<string, string> = {};
  let added = 0;
  const today = new Date();
  await Promise.all(DZ_SOURCES.map(async (s) => {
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
        // ignore stale items (> 120 days)
        if (Date.now() - Date.parse(published) > 120 * 86_400_000) continue;
        const deadline = parseDate(`${r.title} ${r.excerpt}`);
        const res = await col.updateOne({ sourceUrl: r.link }, {
          $set: { lastSeenAt: today, title: clip(r.title, 220), sourceId: s.id, university: s.name, mathSpecific: v.mathSpecific, registration: v.registration, deadline: deadline > published ? deadline : "" },
          $setOnInsert: { publishedAt: published, hidden: false, firstSeenAt: today },
        }, { upsert: true });
        if (res.upsertedCount) added++;
        kept++;
      }
      report[s.id] = `ok:${raw.length}/${kept}`;
    } catch (e) { report[s.id] = `fail:${(e as Error).message.slice(0, 40)}`; }
  }));
  return { added, report, ms: Date.now() - started };
}

export async function latestDzNews(limit = 10) {
  try {
    const col = await newsCol();
    return await col.find({ hidden: false }).sort({ publishedAt: -1, firstSeenAt: -1 }).limit(limit).toArray();
  } catch { return []; }
}
