/** Keyword filter (FR + AR): only mathematics-relevant doctorate announcements. */
const DOC_RX = /(doctorat|3[eè]me? cycle|troisi[eè]me cycle|\bphd\b|formation doctorale|concours d'?acc[eè]s|دكتوراه|دكتورة|الطور الثالث|التكوين في الدكتوراه)/i;
const ACTION_RX = /(inscription|ouverture|concours|candidature|pr[eé]-?inscription|appel|avis|offre de formation|d[ée]p[oô]t|r[ée]sultats?|liste|convocation|calendrier|programme|تسجيل|التسجيل|فتح|مسابقة|ترشح|إعلان|اعلان|نتائج|قائمة|استدعاء|رزنامة|عرض التكوين)/i;
const MATH_RX = /(math[ée]matiques?|\bmaths?\b|statistiques?|probabilit|alg[eè]bre|analyse (math|num|fonct)|g[ée]om[ée]trie|recherche op[ée]rationnelle|optimisation|riyadhiyat|رياضيات|الرياضيات|إحصاء|احتمالات|جبر|تحليل)/i;
const OTHER_RX = /(informatique|chimie|physique|biolog|m[ée]decine|pharmac|droit|[ée]conomi|gestion|commerce|g[ée]nie|architecture|agronom|g[ée]ologie|langue|lettres|histoire|sociologie|psychologie|sport|vétérinaire|إعلام آلي|كيمياء|فيزياء|بيولوجيا|طب|حقوق|اقتصاد|تسيير|هندسة|أدب|تاريخ|علم الاجتماع|علم النفس)/i;
const NOISE_RX = /(جائزة|prix |msca|لينكس|linux|الانتقال الطاقوي|السينمائية|الطاقوي|مناقش|soutenance|منحة|منح |bourse|scholarship|إعادة التسجيل|r[ée]inscription|ميثاق|دفتر|إحصائيات|statistiques? de|الأجانب|[ée]trangers|عن بعد|منصة|charte|cahier|الدكتوراه ل م د للطالب|post-?doctorat|habilitation|\bhdr\b|master\b|licence|bourse de|stage|colloque|s[ée]minaire|conf[ée]rence|soutenance|journ[ée]e d'?[ée]tude|ما بعد الدكتوراه|التأهيل الجامعي|ملتقى|مناقشة)/i;

export type Verdict = { ok: boolean; mathSpecific: boolean; registration: boolean };

export function classifyDz(title: string, excerpt = "", dated = true): Verdict {
  const t = title.replace(/\s+/g, " ");
  const all = `${t} ${excerpt}`;
  if (!DOC_RX.test(t) && !(DOC_RX.test(all) && ACTION_RX.test(t))) return { ok: false, mathSpecific: false, registration: false };
  if (NOISE_RX.test(t) && !/(inscription|concours|تسجيل|مسابقة)/i.test(t)) return { ok: false, mathSpecific: false, registration: false };
  if (NOISE_RX.test(t)) return { ok: false, mathSpecific: false, registration: false };
  // Dateless (HTML-scraped) titles must look like a dated announcement, not a menu link.
  if (!dated && !/20\d{2}/.test(t)) return { ok: false, mathSpecific: false, registration: false };
  const mathSpecific = MATH_RX.test(t);
  // Titles naming a different field only are dropped; generic ones (all fields) are kept.
  if (!mathSpecific && OTHER_RX.test(t)) return { ok: false, mathSpecific: false, registration: false };
  const registration = /(inscription|ouverture|concours|candidature|تسجيل|التسجيل|فتح|مسابقة|ترشح)/i.test(t);
  if (!registration) return { ok: false, mathSpecific, registration };
  return { ok: true, mathSpecific, registration: /(inscription|ouverture|concours|candidature|تسجيل|التسجيل|فتح|مسابقة|ترشح)/i.test(t) };
}
