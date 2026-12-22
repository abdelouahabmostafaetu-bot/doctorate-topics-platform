// فئات تصفية إعلانات الموجز وتصنيفها بالكلمات المفتاحية.
// التصنيف نفسه يُستعمل في الواجهة وفي مرشح MongoDB، حتى تُفرز الفئة
// قبل حدّ العرض (لا بعده) وتكون العدّادات حقيقية لكل الإعلانات.

export const FEED_CATEGORIES = [
  { key: "", label: "الكل" },
  { key: "jobs", label: "توظيف" },
  { key: "grants", label: "منح دكتوراه" },
  { key: "competitions", label: "مسابقات دكتوراه" },
  { key: "conferences", label: "ملتقيات" },
  { key: "results", label: "نتائج وقوائم" },
  { key: "master", label: "ماستر وليسانس" },
  { key: "offers", label: "عروض طلابية" },
  { key: "articles", label: "مقالات" },
] as const;

export type FeedCategoryKey = (typeof FEED_CATEGORIES)[number]["key"];
export type FeedCategory = Exclude<FeedCategoryKey, "">;

/** كلمات مفتاحية لكل فئة تُطابَق مع الصنف والعنوان التمهيدي والعنوان */
export const CATEGORY_KEYWORDS: Record<FeedCategory, string[]> = {
  results: ["قائمة المقبولين", "قائمة الناجحين", "قوائم", "نتائج", "المقبولين", "الناجحين", "résultats", "admis"],
  jobs: ["توظيف", "أستاذ مساعد", "منصب", "مناصب", "recrutement", "enseignant", "maître assistant"],
  grants: ["منحة", "منح", "scholarship", "bourse", "burslari", "تمويل دكتوراه"],
  conferences: ["ملتقى", "ندوة", "مؤتمر", "سمينار", "يوم دراسي", "أيام دراسية", "conference", "seminar", "colloque", "workshop", "rama"],
  master: ["ماستر", "ليسانس", "master", "licence"],
  offers: ["عرض", "عروض", "تخفيض", "مجاني للطلبة", "للطلبة", "student offer"],
  articles: ["مقال", "مقالات", "مجلة", "نشر علمي", "article", "journal"],
  competitions: ["مسابقة", "مسابقات", "دكتوراه", "تسجيل", "concours", "doctorat", "phd"],
};

/** أولوية التصنيف: أول فئة تطابق كلماتها هي فئة الإعلان */
export const CATEGORY_ORDER: FeedCategory[] = [
  "results", "jobs", "grants", "conferences", "master", "offers", "articles", "competitions",
];

/** تصنيف إعلان واحد في فئة واحدة حسب الأولوية، أو "" إن لم ينتمِ لأي فئة */
export function classifyFeedItem(text: string): FeedCategoryKey {
  const haystack = text.toLowerCase();
  for (const key of CATEGORY_ORDER) {
    if (CATEGORY_KEYWORDS[key].some((kw) => haystack.includes(kw.toLowerCase()))) return key;
  }
  return "";
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** شرط Mongo: كلمة من كلمات الفئة في الصنف أو التمهيدي أو العنوان */
function keywordCondition(key: FeedCategory): Record<string, unknown> {
  const regex = { $regex: CATEGORY_KEYWORDS[key].map(escapeRegex).join("|"), $options: "i" };
  return { $or: [{ category: regex }, { kicker: regex }, { title: regex }] };
}

/**
 * مرشح Mongo لفئة واحدة بنفس أولوية classifyFeedItem:
 * يطابق كلمات الفئة ولا يطابق أي فئة أعلى أولوية.
 */
export function feedCategoryFilter(key: FeedCategoryKey): Record<string, unknown> {
  if (!key) return {};
  const higher = CATEGORY_ORDER.slice(0, CATEGORY_ORDER.indexOf(key));
  return {
    $and: [
      keywordCondition(key),
      ...higher.map((h) => ({ $nor: [keywordCondition(h)] })),
    ],
  };
}
