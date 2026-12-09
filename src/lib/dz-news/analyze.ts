/**
 * Deep content analysis of an announcement: reads the article page and attached PDFs,
 * inspects the fields/specialties and verifies whether mathematics is covered.
 * Deterministic first; optional LLM second opinion if an AI key is configured in /admin/ai.
 */
import { get, htmlToText, decodeEntities } from "@/lib/opportunities/parse";

export type MathVerdict = "math" | "national" | "other" | "unknown";
export type Analysis = { verdict: MathVerdict; evidence: string; chars: number };

// Unambiguous mathematics discipline/specialty signals (AR + FR + EN).
// Excludes "الرياضية" (sports) and exam-only subfields like "analyse numérique" inside a physics table.
const MATH_DISCIPLINE = /((?<![\u0600-\u06FF])(?:ال)?رياضيات(?![\u0600-\u06FF])|(?<![\u0600-\u06FF])(?:ال)?احتمالات|(?<![\u0600-\u06FF])(?:ال)?جبر(?![\u0600-\u06FF])|الإحصاء والاحتمالات|إحصاء رياضي|هندسة تفاضلية|التحليل (?:الدالي|الرياضي)|تحليل (?:دالي|رياضي)|بحوث العمليات|البحث العملياتي|معادلات تفاضلية|math[ée]matiques?|\bmaths?\b|probabilit[ée]s?|alg[eè]bre|analyse fonctionnelle|recherche op[ée]rationnelle|mathematics)/i;

// Secondary math signals: only count if surrounding text is NOT physics/engineering (e.g. SM / Thermofluide).
const MATH_SECONDARY = /(analyse num[ée]rique|تحليل عددي|التحليل العددي|statistiques? appliqu[ée]es?|statistique et)/i;
const PHYSICS_ENG_CTX = /(فيزياء|فبياء|physique|thermofluide|m[ée]canique|g[ée]nie|\bSM\b|الطاق)/i;

// Other, non-mathematics fields.
const OTHER_FIELDS = /(informatique|إعلام آلي|الإعلام الآلي|ذكاء اصطناعي|chimie|كيمياء|physique|فيزياء|biolog|بيولوج|علوم الطبيعة|m[ée]decine|طب\b|pharmac|صيدلة|droit|حقوق|[ée]conomi|اقتصاد|gestion|تسيير|commerce|تجارة|g[ée]nie|هندسة|architecture|عمارة|agronom|فلاح|g[ée]ologie|جيولوجيا|langue|لغة|litt[ée]rature|أدب|histoire|تاريخ|sociologie|علم الاجتماع|psychologie|علم النفس|sport|رياضية|بدنية|[ée]nerg|طاق|cin[ée]ma|سينما|information et communication|إعلام واتصال|sciences politiques|علوم سياسية|islamique|إسلامية|traduction|ترجمة|مركبات|كهربائ)/gi;

// Signals of a nationwide general calendar / PROGRES registration announcement applying to all fields.
const NATIONAL_GENERAL_RX = /(progres|بروغرس|بروغراس|webdoctorat|رزنامة تنظيم مسابقة الالتحاق|الرزنامة الوطنية|وزارة التعليم العالي|mesrs)/i;

async function pdfText(url: string): Promise<string> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000), headers: { "User-Agent": "Mozilla/5.0 (compatible; DocMathDZ-news/1.0)" } });
    if (!res.ok) return "";
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length > 6_000_000) return "";
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const doc = await pdfjs.getDocument({ data: buf, useSystemFonts: true, disableFontFace: true }).promise;
    let out = "";
    for (let i = 1; i <= Math.min(doc.numPages, 12); i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      out += content.items.map((it) => ("str" in it ? it.str : "")).join(" ") + "\n";
    }
    return out;
  } catch { return ""; }
}

/** Fetch article page + up to 2 attached PDFs and return plain text. */
export async function fetchAnnouncementText(url: string): Promise<string> {
  let html = "";
  try { html = await get(url, 12_000); } catch { return ""; }
  const main = html.match(/<(article|main)[\s\S]*?<\/\1>/i)?.[0] ?? html.match(/class="[^"]*(?:entry-content|post-content|article-content)[^"]*"[\s\S]*/i)?.[0] ?? "";
  // Drop page navigation/menus and related-posts blocks ("You may also like" / "مواضيع ذات صلة").
  const cleanedMain = main
    .replace(/<aside[\s\S]*?<\/aside>/gi, " ")
    .replace(/<div[^>]+class="[^"]*(?:related|yarpp|jp-relatedposts|sharedaddy|post-navigation)[^"]*"[\s\S]*$/i, "");
  let text = cleanedMain ? htmlToText(cleanedMain) : "";
  text = text.replace(/(?:You may also like|Articles similaires|Related Posts|مواضيع ذات صلة|قد يعجبك)[\s\S]*$/i, "");
  const scope = cleanedMain || html;
  const pdfs = [...new Set([...scope.matchAll(/href="([^"]+\.pdf[^"]*)"/gi)].map((m) => { try { return new URL(decodeEntities(m[1]), url).toString(); } catch { return ""; } }).filter(Boolean))].slice(0, 2);
  for (const p of pdfs) text += "\n" + (await pdfText(p));
  return text;
}

export function judge(title: string, body: string, opts?: { nationalSource?: boolean }): Analysis {
  const text = `${title}\n${body}`.replace(/\s+/g, " ");
  const chars = body.replace(/\s+/g, " ").trim().length;

  const m = text.match(MATH_DISCIPLINE);
  if (m) {
    const i = m.index ?? 0;
    return { verdict: "math", evidence: text.slice(Math.max(0, i - 35), i + 65).trim(), chars };
  }

  const s = text.match(MATH_SECONDARY);
  if (s) {
    const i = s.index ?? 0;
    const ctx = text.slice(Math.max(0, i - 80), i + 80);
    if (!PHYSICS_ENG_CTX.test(ctx)) {
      return { verdict: "math", evidence: ctx.trim(), chars };
    }
  }

  const others = new Set((text.match(OTHER_FIELDS) ?? []).map((x) => x.toLowerCase()));
  if (others.size >= 1 && (chars > 200 || OTHER_FIELDS.test(title))) {
    return { verdict: "other", evidence: [...others].slice(0, 4).join("، "), chars };
  }

  // Official nationwide MESRS / DGRSDT announcements apply to all specialties including mathematics.
  if (opts?.nationalSource && NATIONAL_GENERAL_RX.test(text)) {
    return { verdict: "national", evidence: "إعلان وطني رسمي (يشمل كل التخصصات)", chars };
  }

  return { verdict: "unknown", evidence: "", chars };
}

/** Optional AI second opinion for ambiguous cases. Never invents: answers only MATH/NATIONAL/OTHER/UNCLEAR. */
export async function aiMathCheck(title: string, body: string): Promise<MathVerdict | null> {
  try {
    const { resolveProvider, askLLM } = await import("@/lib/ai/llm");
    if (!(await resolveProvider("general"))) return null;
    const ans = await askLLM(
      `Algerian PhD announcement. Classify strictly into ONE word:\n` +
      `- MATH: explicitly includes Mathematics / Statistics / Probability / Operations Research PhD positions or results.\n` +
      `- NATIONAL: general nationwide MESRS/PROGRES calendar or registration rules applying to ALL specialties including mathematics.\n` +
      `- OTHER: limited to non-math fields (physics, engineering, CS, energy, cinema, law, economics, etc.) or foreign scholarships.\n` +
      `- UNCLEAR: not enough information.\n\nTitle: ${title}\nText: ${body.slice(0, 3500)}`,
      "general",
    );
    const a = ans.trim().toUpperCase();
    if (a.startsWith("MATH")) return "math";
    if (a.startsWith("NATIONAL")) return "national";
    if (a.startsWith("OTHER")) return "other";
    return null;
  } catch { return null; }
}

export async function analyzeAnnouncement(
  url: string,
  title: string,
  opts?: { inlineBody?: string; nationalSource?: boolean; mathFaculty?: boolean },
): Promise<Analysis> {
  if (opts?.mathFaculty) return { verdict: "math", evidence: "كلية الرياضيات", chars: title.length };
  const body = opts?.inlineBody ?? (await fetchAnnouncementText(url));
  let a = judge(title, body, { nationalSource: opts?.nationalSource });
  if (a.verdict === "unknown" && body.length > 150) {
    const ai = await aiMathCheck(title, body);
    if (ai) a = { ...a, verdict: ai, evidence: a.evidence || "تحقق بالذكاء الاصطناعي" };
  }
  return a;
}
