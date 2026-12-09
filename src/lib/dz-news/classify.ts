/** Keyword pre-filter (FR + AR): doctorate competition/registration announcements only. */
const DOC_RX = /(doctorat|3[eè]me? cycle|troisi[eè]me cycle|\bphd\b|formation doctorale|concours d'?acc[eè]s|دكتوراه|دكتورة|الطور الثالث|التكوين في الدكتوراه)/i;
const ACTION_RX = /(inscription|ouverture|concours|candidature|pr[eé]-?inscription|appel|avis|offre de formation|d[ée]p[oô]t|r[ée]sultats?|liste|convocation|calendrier|programme|تسجيل|التسجيل|فتح|مسابقة|ترشح|إعلان|اعلان|نتائج|قائمة|استدعاء|رزنامة|عرض التكوين)/i;
const MATH_RX = /(math[ée]matiques?|\bmaths?\b|statistiques?|probabilit|alg[eè]bre|analyse (math|num|fonct)|g[ée]om[ée]trie|recherche op[ée]rationnelle|optimisation|riyadhiyat|رياضيات|الرياضيات|إحصاء|احتمالات|جبر)/i;
const OTHER_RX = /(informatique|chimie|physique|biolog|m[ée]decine|pharmac|droit|[ée]conomi|gestion|commerce|g[ée]nie|architecture|agronom|g[ée]ologie|langue|lettres|histoire|sociologie|psychologie|sport|vétérinaire|إعلام آلي|الإعلام الآلي|كيمياء|فيزياء|بيولوجيا|طب|حقوق|اقتصاد|تسيير|هندسة|أدب|تاريخ|علم الاجتماع|علم النفس|الطاقات المتجددة|المركبات الكهربائية|التنمية المستدامة|الأمن السيبراني|الذكاء الاصطناعي|الكهربائية)/i;
const NOISE_RX = /(جائزة|prix |msca|لينكس|linux|الانتقال الطاقوي|السينمائية|الطاقوي|الطاقات المتجددة|المركبات الكهربائية|التنمية المستدامة|الحركية|mobilit[ée]|الطيران|الأساتذة المساعدين|formula student|سلوفاكيا|indon[ée]s|مناقش|soutenance|منحة|منح |bourse|scholarship|كوريا|الصين|روسيا|اليابان|تركيا|ألمانيا|بيلاروسيا|قطر|المجر|gist|daad|mext|برنامج الماستر والدكتوراه ب|إعادة التسجيل|r[ée]inscription|ميثاق|دفتر|إحصائيات|statistiques? de|الأجانب|[ée]trangers|عن بعد|charte|cahier|الدكتوراه ل م د للطالب|post-?doctorat|habilitation|\bhdr\b|licence|stage|colloque|s[ée]minaire|conf[ée]rence|journ[ée]e d'?[ée]tude|ما بعد الدكتوراه|التأهيل الجامعي|ملتقى)/i;
const THEMATIC_SCHOOL_RX = /(مدرسة دكتوراه|مدرسة الدكتوراه|المدرسة الدكتورالية|[ée]cole doctorale)/i;

export type Verdict = { ok: boolean; mathSpecific: boolean; registration: boolean };

export function classifyDz(title: string, excerpt = "", dated = true): Verdict {
  const t = title.replace(/\s+/g, " ");
  const all = `${t} ${excerpt}`;
  if (!DOC_RX.test(t) && !(DOC_RX.test(all) && ACTION_RX.test(t))) return { ok: false, mathSpecific: false, registration: false };
  if (NOISE_RX.test(t)) return { ok: false, mathSpecific: false, registration: false };
  // Dateless (HTML-scraped) titles must look like a dated announcement, not a menu link.
  if (!dated && !/20\d{2}/.test(t)) return { ok: false, mathSpecific: false, registration: false };
  const mathSpecific = MATH_RX.test(t);
  // Thematic national doctoral schools (energy, EV, cinema, etc.) are dropped unless they mention math.
  if (!mathSpecific && THEMATIC_SCHOOL_RX.test(t)) return { ok: false, mathSpecific: false, registration: false };
  // Titles naming a different field only are dropped.
  if (!mathSpecific && OTHER_RX.test(t)) return { ok: false, mathSpecific: false, registration: false };
  const registration = /(inscription|ouverture|concours|candidature|تسجيل|التسجيل|فتح|مسابقة|ترشح|نتائج|قوائم|رزنامة|r[ée]sultats?|liste|calendrier)/i.test(t);
  if (!registration) return { ok: false, mathSpecific, registration };
  return { ok: true, mathSpecific, registration };
}
