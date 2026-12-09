/** Keyword pre-filter (FR + AR): doctorate competition/registration/decision/doctoral-school announcements. */
const DOC_RX = /(doctorat|3[eè]me? cycle|troisi[eè]me cycle|\bphd\b|formation doctorale|[ée]cole doctorale|concours d'?acc[eè]s|دكتوراه|دكتورة|الطور الثالث|التكوين في الدكتوراه|مدرسة (?:ال)?دكتوراه|المدرسة الدكتورالية)/i;
const ACTION_RX = /(inscription|ouverture|concours|candidature|pr[eé]-?inscription|appel|avis|offre de formation|d[ée]p[oô]t|r[ée]sultats?|liste|convocation|calendrier|programme|arr[êe]t[ée]|annexe|postes|[ée]cole doctorale|تسجيل|التسجيل|فتح|مسابقة|ترشح|إعلان|اعلان|نتائج|قائمة|قوائم|استدعاء|رزنامة|عرض التكوين|قرار|ملحق|مقاعد|تأهيل|مدرسة (?:ال)?دكتوراه)/i;
const MATH_RX = /(math[ée]matiques?|\bmaths?\b|statistiques?|probabilit|alg[eè]bre|analyse (math|num|fonct)|g[ée]om[ée]trie|recherche op[ée]rationnelle|optimisation|riyadhiyat|رياضيات|الرياضيات|إحصاء|احتمالات|جبر)/i;
const OTHER_RX = /(informatique|chimie|physique|biolog|m[ée]decine|pharmac|droit|[ée]conomi|gestion|commerce|g[ée]nie|architecture|agronom|g[ée]ologie|langue|lettres|histoire|sociologie|psychologie|sport|vétérinaire|إعلام آلي|الإعلام الآلي|كيمياء|فيزياء|بيولوجيا|طب|حقوق|اقتصاد|تسيير|هندسة|أدب|تاريخ|علم الاجتماع|علم النفس|الطاقات المتجددة|المركبات الكهربائية|التنمية المستدامة|الأمن السيبراني|الكهربائية)/i;
const NOISE_RX = /(جائزة|prix |msca|لينكس|linux|السينمائية|مناقش|soutenance|منحة|منح |bourse|scholarship|كوريا|الصين|روسيا|اليابان|تركيا|ألمانيا|بيلاروسيا|قطر|المجر|gist|daad|mext|برنامج الماستر والدكتوراه ب|إعادة التسجيل|r[ée]inscription|ميثاق|دفتر|إحصائيات|statistiques? de|الأجانب|[ée]trangers|عن بعد|charte|cahier|الدكتوراه ل م د للطالب|post-?doctorat|habilitation|\bhdr\b|licence|stage|colloque|s[ée]minaire|conf[ée]rence|journ[ée]e d'?[ée]tude|ما بعد الدكتوراه|التأهيل الجامعي|ملتقى|الحركية|mobilit[ée]|الطيران|الأساتذة المساعدين|formula student|سلوفاكيا|indon[ée]s|erasmus)/i;

export type Verdict = { ok: boolean; mathSpecific: boolean; registration: boolean };

export function classifyDz(title: string, excerpt = "", dated = true): Verdict {
  const t = title.replace(/\s+/g, " ");
  const all = `${t} ${excerpt}`;
  if (!DOC_RX.test(t) && !(DOC_RX.test(all) && ACTION_RX.test(t))) return { ok: false, mathSpecific: false, registration: false };
  if (NOISE_RX.test(t)) return { ok: false, mathSpecific: false, registration: false };
  // Dateless (HTML-scraped) titles must belong to 2026+ (drops menu links and 2016-2025 archive links).
  if (!dated && !/202[6-9]/.test(t)) return { ok: false, mathSpecific: false, registration: false };
  const mathSpecific = MATH_RX.test(t);
  // Interdisciplinary national doctoral schools and ministerial decisions/annexes often include math seats inside their PDF even when the title names another theme (e.g. Biology/AI).
  const mayBeMultidisciplinary = /(قرار|ملحق|مقاعد|arr[êe]t[ée]|annexe|[ée]cole doctorale|مدرسة (?:ال)?دكتوراه|المدرسة الدكتورالية)/i.test(t);
  if (!mathSpecific && !mayBeMultidisciplinary && OTHER_RX.test(t)) return { ok: false, mathSpecific: false, registration: false };
  const registration = /(inscription|ouverture|concours|candidature|arr[êe]t[ée]|annexe|postes|[ée]cole doctorale|تسجيل|التسجيل|فتح|مسابقة|ترشح|نتائج|قوائم|رزنامة|قرار|ملحق|مقاعد|مدرسة (?:ال)?دكتوراه|r[ée]sultats?|liste|calendrier)/i.test(t);
  if (!registration) return { ok: false, mathSpecific, registration };
  return { ok: true, mathSpecific, registration };
}
