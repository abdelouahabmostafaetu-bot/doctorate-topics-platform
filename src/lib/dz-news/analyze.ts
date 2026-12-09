/**
 * Deep multi-layer content analyzer for Algerian PhD announcements:
 * 1) Extracts main article text (stripping menus & related-posts widgets).
 * 2) Extracts PDFs from <a>, <iframe>, <embed>, <object>, and Google Drive links (up to 4 PDFs).
 * 3) Handles reversed-Arabic glyph streams from PDFs.
 * 4) Falls back to OCR (ocrPdf / askVision via /admin/ai) for scanned PDFs or image-only posts.
 * 5) Checks the full family of Algerian mathematics PhD domains & specialties (not just one keyword).
 */
import { htmlToText, decodeEntities } from "@/lib/opportunities/parse";
import { ocrPdfSmart, ocrImageSmart } from "./ocr";
import { dzGetText, dzGetBuffer } from "./http";
import { extractDetails, type ExtractedDetails } from "./extract-details";

export type MathVerdict = "math" | "national" | "other" | "unknown";
export type Analysis = { verdict: MathVerdict; evidence: string; chars: number; ocrFailed?: boolean; details?: ExtractedDetails };

// Full family of Algerian mathematics PhD disciplines & specialties (AR + FR + EN).
// Deliberately excludes "الرياضية" (sports).
const MATH_DISCIPLINE = new RegExp(
  "(" +
    "(?<![\\u0600-\\u06FF])(?:[وبل])?(?:ال)?رياضيات(?![\\u0600-\\u06FF])|" +
    "(?<![\\u0600-\\u06FF])(?:ال)?احتمالات|" +
    "(?<![\\u0600-\\u06FF])(?:ال)?جبر(?![\\u0600-\\u06FF])|" +
    "الإحصاء والاحتمالات|إحصاء رياضي|هندسة تفاضلية|طوبولوجيا|الطوبولوجيا|" +
    "التحليل (?:الدالي|الرياضي|المركب|التوافقي)|تحليل (?:دالي|رياضي|مركب)|" +
    "بحوث العمليات|البحث العملياتي|معادلات تفاضلية|المعادلات التفاضلية|" +
    "النمذجة الرياضية|الأمثلية|أنظمة ديناميكية|الرياضيات التطبيقية|الرياضيات البحتة|" +
    "math[ée]matiques?|\\bmaths?\\b|probabilit[ée]s?|alg[eè]bre|topologie|" +
    "analyse (?:fonctionnelle|math[ée]matique|complexe|harmonique)|" +
    "recherche op[ée]rationnelle|g[ée]om[ée]trie diff[ée]rentielle|" +
    "[ée]quations? (?:aux d[ée]riv[ée]es partielles|diff[ée]rentielles)|\\bEDP\\b|" +
    "syst[eè]mes? dynamiques?|mod[ée]lisation math[ée]matique|calcul scientifique|" +
    "th[ée]orie des nombres|biomath[ée]matiques?|actuariat|mathematics" +
  ")",
  "i",
);

// Secondary math signals: count as math unless inside a Physics/Engineering table (e.g. SM / Thermofluide).
const MATH_SECONDARY = /(analyse num[ée]rique|تحليل عددي|التحليل العددي|statistiques? (?:appliqu[ée]es?|math[ée]matiques?)|statistique et|optimisation et)/i;
const PHYSICS_ENG_CTX = /(فيزياء|فبياء|physique|thermofluide|m[ée]canique|g[ée]nie|\bSM\b|الطاق)/i;

// Other, non-mathematics fields.
const OTHER_FIELDS = /(informatique|إعلام آلي|الإعلام الآلي|ذكاء اصطناعي|chimie|كيمياء|physique|فيزياء|biolog|بيولوج|علوم الطبيعة|m[ée]decine|طب\b|pharmac|صيدلة|droit|حقوق|[ée]conomi|اقتصاد|gestion|تسيير|commerce|تجارة|g[ée]nie|هندسة|architecture|عمارة|agronom|فلاح|g[ée]ologie|جيولوجيا|langue|لغة|litt[ée]rature|أدب|histoire|تاريخ|sociologie|علم الاجتماع|psychologie|علم النفس|sport|رياضية|بدنية|[ée]nerg|طاق|cin[ée]ma|سينما|information et communication|إعلام واتصال|sciences politiques|علوم سياسية|islamique|إسلامية|traduction|ترجمة|مركبات|كهربائ|طيران|a[ée]ronautique)/gi;

const NATIONAL_GENERAL_RX = /(progres|بروغرس|بروغراس|webdoctorat|رزنامة تنظيم مسابقة الالتحاق|الرزنامة الوطنية|وزارة التعليم العالي|mesrs)/i;

/** Reverse Arabic-only tokens so reversed glyph streams from PDFs ("تايضايرلا") still match. */
function withReversedArabic(text: string): string {
  const rev = text.replace(/[\u0600-\u06FF]{3,}/g, (w) => [...w].reverse().join(""));
  return rev === text ? text : `${text}\n${rev}`;
}

const BOILERPLATE_PDF_RX = /(charte|colloque|seminaire|s[ée]minaire|brochure|statut|reglement_interieur|cellule_de_num)/i;
const PRIORITY_PDF_RX = /(doctorat|concours|annexe|ecole|arrete|arr[êe]t[ée]|calendrier|poste|2026|2027|دكتوراه|مسابقة|ملحق|قرار|رزنامة)/i;

/** Extract PDF URLs from <a>, <iframe>, <embed>, <object>, and Google Drive links, prioritizing article-body & doctorate PDFs. */
function extractPdfUrls(mainHtml: string, fullHtml: string, baseUrl: string): string[] {
  const collect = (h: string) => {
    const found: string[] = [];
    const push = (raw: string) => {
      try {
        const u = new URL(decodeEntities(raw).replace(/ /g, "%20"), baseUrl).toString();
        if (!BOILERPLATE_PDF_RX.test(u)) found.push(u);
      } catch {}
    };
    for (const m of h.matchAll(/(?:href|src|data)="([^"]+\.pdf(?:\?[^"]*)?)"/gi)) push(m[1]);
    for (const m of h.matchAll(/https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/gi)) {
      found.push(`https://drive.google.com/uc?export=download&id=${m[1]}`);
    }
    return found;
  };
  const primary = collect(mainHtml);
  const secondary = collect(fullHtml).filter((u) => PRIORITY_PDF_RX.test(u));
  const merged = [...new Set([...primary, ...secondary])];
  merged.sort((a, b) => Number(PRIORITY_PDF_RX.test(b)) - Number(PRIORITY_PDF_RX.test(a)));
  return merged.slice(0, 4);
}

/** Extract main announcement image URLs (for scanned/poster announcements). */
function extractPosterImages(html: string, baseUrl: string): string[] {
  const urls = new Set<string>();
  for (const m of html.matchAll(/<img[^>]+src="([^"]+\.(?:jpe?g|png|webp)(?:\?[^"]*)?)"/gi)) {
    const u = decodeEntities(m[1]);
    if (/(logo|icon|avatar|emoji|banner|flag|150x150|32x32|separateur|slide-)/i.test(u)) continue;
    try { urls.add(new URL(u.replace(/ /g, "%20"), baseUrl).toString()); } catch {}
  }
  return [...urls].slice(0, 2);
}

async function pdfText(url: string): Promise<{ text: string; ocrFailed: boolean }> {
  try {
    const res = await dzGetBuffer(url, 15_000, "application/pdf,*/*", 7_000_000);
    const buf = new Uint8Array(res.body);
    if (buf.length > 7_000_000 || buf.length < 200) return { text: "", ocrFailed: false };
    // Verify PDF magic header (%PDF-)
    if (buf[0] !== 0x25 || buf[1] !== 0x50 || buf[2] !== 0x44 || buf[3] !== 0x46) return { text: "", ocrFailed: false };
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    // Pass a copy to pdfjs because getDocument transfers/detaches the ArrayBuffer (zeroing buf.length to 0).
    const doc = await pdfjs.getDocument({ data: buf.slice(), useSystemFonts: true, disableFontFace: true }).promise;
    let out = "";
    for (let i = 1; i <= Math.min(doc.numPages, 15); i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      out += content.items.map((it) => ("str" in it ? it.str : "")).join(" ") + "\n";
    }
    // Scanned image PDF or corrupt/garbage embedded OCR layer: run 3-tier OCR (Tesseract → OCR.space → /admin/ai).
    const realWords = (out.match(/[\u0600-\u06FFa-zA-Z]{4,}/g) ?? []).length;
    if (realWords < 15) {
      const ocr = await ocrPdfSmart(buf);
      if (ocr) return { text: out + "\n" + ocr, ocrFailed: false };
      return { text: out, ocrFailed: true };
    }
    return { text: out, ocrFailed: false };
  } catch { return { text: "", ocrFailed: true }; }
}

/** Optional Vision OCR for image-only announcements (e.g., JPEG table posted without text/PDF). */
async function visionCheckImages(imageUrls: string[], title: string): Promise<MathVerdict | null> {
  if (!imageUrls.length) return null;
  try {
    const { resolveProvider, askVision } = await import("@/lib/ai/llm");
    if (!(await resolveProvider("general"))) return null;
    const dataUrls: string[] = [];
    for (const u of imageUrls) {
      try {
        const r = await dzGetBuffer(u, 10_000, "image/*,*/*", 3_000_000);
        const ct = r.contentType || "image/jpeg";
        if (r.body.length > 3_000_000 || r.body.length < 5_000) continue;
        dataUrls.push(`data:${ct.split(";")[0]};base64,${r.body.toString("base64")}`);
      } catch {}
    }
    if (!dataUrls.length) return null;
    const ans = await askVision(
      `Algerian PhD announcement image. Title: "${title}". Does this announcement open positions/specialties in MATHEMATICS (Mathématiques, Probabilités, Statistique, Recherche Opérationnelle, Algèbre, Analyse)? Reply ONE word: MATH, OTHER, or UNCLEAR.`,
      dataUrls,
    );
    const a = ans.trim().toUpperCase();
    if (a.startsWith("MATH")) return "math";
    if (a.startsWith("OTHER")) return "other";
    return null;
  } catch { return null; }
}

/** Fetch article body + attached PDFs (or direct PDF if url ends in .pdf) + poster image OCR. */
export async function fetchAnnouncementContent(url: string): Promise<{ text: string; images: string[]; pdfUrls: string[]; ocrFailed: boolean }> {
  // Direct PDF announcement link (very common on Algerian university homepages)
  if (/\.pdf(?:\?|$)/i.test(url)) {
    const p = await pdfText(url);
    return { text: p.text, images: [], pdfUrls: [url], ocrFailed: p.ocrFailed };
  }
  let html = "";
  try { html = await dzGetText(url, 12_000); } catch { return { text: "", images: [], pdfUrls: [], ocrFailed: true }; }
  const main =
    html.match(/<(article|main)[\s\S]*?<\/\1>/i)?.[0] ??
    html.match(/class="[^"]*(?:entry-content|post-content|article-content|item-page|com-content-article)[^"]*"[\s\S]*/i)?.[0] ??
    "";
  const cleanedMain = main
    .replace(/<aside[\s\S]*?<\/aside>/gi, " ")
    .replace(/<div[^>]+class="[^"]*(?:related|yarpp|jp-relatedposts|sharedaddy|post-navigation)[^"]*"[\s\S]*$/i, "");
  let text = cleanedMain ? htmlToText(cleanedMain) : "";
  text = text.replace(/(?:You may also like|Articles similaires|Related Posts|مواضيع ذات صلة|قد يعجبك)[\s\S]*$/i, "");
  const pdfs = extractPdfUrls(cleanedMain, html, url);
  let ocrFailed = false;
  for (const p of pdfs) {
    const res = await pdfText(p);
    text += "\n" + res.text;
    if (res.ocrFailed) ocrFailed = true;
  }
  const images = extractPosterImages(cleanedMain || html, url);
  // Image-only announcement (e.g. JPEG poster table): OCR via Tesseract / OCR.space.
  if (text.replace(/\s+/g, "").length < 180 && images.length) {
    for (const img of images) {
      const ocr = await ocrImageSmart(img);
      if (ocr) text += "\n" + ocr;
    }
  }
  return { text, images, pdfUrls: pdfs, ocrFailed };
}

export function judge(title: string, body: string, opts?: { nationalSource?: boolean; ocrFailed?: boolean }): Analysis {
  const rawText = `${title}\n${body}`.replace(/\s+/g, " ");
  const text = withReversedArabic(rawText);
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

  // If a scanned PDF failed to OCR, don't reject prematurely based on title alone — retry next run.
  if (opts?.ocrFailed) {
    return { verdict: "unknown", evidence: "", chars, ocrFailed: true };
  }

  const others = new Set((text.match(OTHER_FIELDS) ?? []).map((x) => x.toLowerCase()));
  if (others.size >= 1 && (chars > 200 || OTHER_FIELDS.test(title))) {
    return { verdict: "other", evidence: [...others].slice(0, 4).join("، "), chars };
  }

  if (opts?.nationalSource && NATIONAL_GENERAL_RX.test(text)) {
    return { verdict: "national", evidence: "إعلان وطني رسمي (يشمل كل التخصصات)", chars };
  }

  return { verdict: "unknown", evidence: "", chars };
}

/** Optional AI second opinion for ambiguous text cases. Never invents: answers only MATH/NATIONAL/OTHER/UNCLEAR. */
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
  const fetched =
    opts?.inlineBody !== undefined
      ? { text: opts.inlineBody, images: [], pdfUrls: [], ocrFailed: false }
      : await fetchAnnouncementContent(url);
  const details = extractDetails(title, fetched.text, fetched.pdfUrls, url);
  if (opts?.mathFaculty) return { verdict: "math", evidence: "كلية الرياضيات", chars: fetched.text.length || title.length, details };
  let a = judge(title, fetched.text, { nationalSource: opts?.nationalSource, ocrFailed: fetched.ocrFailed });
  if (a.verdict === "unknown" && fetched.text.length > 150) {
    const ai = await aiMathCheck(title, fetched.text);
    if (ai) a = { ...a, verdict: ai, evidence: a.evidence || "تحقق بالذكاء الاصطناعي" };
  }
  if (a.verdict === "unknown" && fetched.images.length) {
    const vis = await visionCheckImages(fetched.images, title);
    if (vis) a = { ...a, verdict: vis, evidence: "تحقق من صورة الإعلان" };
  }
  return { ...a, details };
}
