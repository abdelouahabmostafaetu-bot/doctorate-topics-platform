import { normalizeReviewTopic } from "./review-topics";

// إحصاءات صفحة «ماذا أراجع؟» — دوال خالصة بلا قاعدة بيانات

export const MIN_TAGGED_EXAMS = 3;
export const MAX_TOP_TOPICS = 8;

export type ReviewExam = {
  slug: string;
  year: number;
  examNumber: number | null;
  examType: "general" | "specialty";
  specialtyName: string;
  problems: Array<{ tags: string[]; problemNumber?: number; title?: string }>;
};

export type ReviewTopic = {
  key: string;
  label: string;
  exams: ReviewExam[];
  years: number[];
  percent: number;
  /** فترة ويلسون التقريبية (95%) بالنسبة المئوية */
  low: number;
  high: number;
};

/** وسوم الامتحان بعد توحيد كتابتها، كل وسم مرة واحدة: المفتاح ← الصيغة */
export function examTags(exam: ReviewExam): Map<string, string> {
  const tags = new Map<string, string>();
  for (const raw of exam.problems.flatMap((problem) => problem.tags)) {
    const { key, label } = normalizeReviewTopic(raw);
    if (label && !tags.has(key)) tags.set(key, label);
  }
  return tags;
}

/** Number of stored exercises carrying the topic, not occurrences in text. */
export function countTopicExercises(exams: ReviewExam[], key: string) {
  return exams.reduce((total, exam) => total + exam.problems.filter((problem) =>
    problem.tags.some((tag) => normalizeReviewTopic(tag).key === key)).length, 0);
}

export function wilsonInterval(count: number, total: number) {
  if (total <= 0) return { low: 0, high: 0 };
  const z = 1.96;
  const p = count / total;
  const scale = 1 + (z * z) / total;
  const center = (p + (z * z) / (2 * total)) / scale;
  const half =
    (z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total))) / scale;
  return {
    low: Math.round(Math.max(0, center - half) * 100),
    high: Math.round(Math.min(1, center + half) * 100),
  };
}

/** كل مواضيع مجموعة امتحانات، مرتبة من الأكثر ظهورًا */
export function buildReviewStats(exams: ReviewExam[]) {
  const byKey = new Map<string, { forms: Map<string, number>; exams: ReviewExam[] }>();
  let taggedCount = 0;

  for (const exam of exams) {
    const tags = examTags(exam);
    if (tags.size === 0) continue;
    taggedCount += 1;

    for (const [key, label] of tags) {
      const entry = byKey.get(key) ?? { forms: new Map<string, number>(), exams: [] };
      entry.forms.set(label, (entry.forms.get(label) ?? 0) + 1);
      entry.exams.push(exam);
      byKey.set(key, entry);
    }
  }

  const topics: ReviewTopic[] = [...byKey]
    .map(([key, entry]) => ({
      key,
      // أكثر صيغة كتابة استعمالًا
      label: [...entry.forms].sort((a, b) => b[1] - a[1])[0][0],
      exams: entry.exams,
      years: [...new Set(entry.exams.map((exam) => exam.year))].sort((a, b) => a - b),
      percent: Math.round((entry.exams.length / taggedCount) * 100),
      ...wilsonInterval(entry.exams.length, taggedCount),
    }))
    .sort(
      (a, b) =>
        b.exams.length - a.exams.length ||
        b.years.length - a.years.length ||
        b.years[b.years.length - 1] - a.years[a.years.length - 1] ||
        a.label.localeCompare(b.label, "ar"),
    );

  const enough = taggedCount >= MIN_TAGGED_EXAMS;

  return {
    topics,
    top: enough
      ? topics.filter((topic) => topic.exams.length >= 2).slice(0, MAX_TOP_TOPICS)
      : [],
    enough,
    total: exams.length,
    taggedCount,
    untaggedCount: exams.length - taggedCount,
    yearCount: new Set(exams.filter((e) => examTags(e).size > 0).map((e) => e.year)).size,
  };
}

/** عدد الامتحانات في كل سنة، الأحدث أولًا */
export function buildYearStats(exams: ReviewExam[]) {
  return [...new Set(exams.map((exam) => exam.year))]
    .sort((a, b) => b - a)
    .map((year) => {
      const list = exams.filter((exam) => exam.year === year);
      return {
        year,
        exams: list,
        general: list.filter((exam) => exam.examType === "general").length,
        specialty: list.filter((exam) => exam.examType === "specialty").length,
        tagged: list.filter((exam) => examTags(exam).size > 0).length,
      };
    });
}

export type SpecialtyWeight = {
  /** معرّف المجموعة كما في واجهة المراجعة: general أو s:<اسم التخصص> */
  id: string;
  name: string;
  exams: number;
  /** حصة المجموعة من كل امتحانات الجامعة بالنسبة المئوية */
  share: number;
  exercises: number;
  tagged: number;
  firstYear: number;
  lastYear: number;
  /** أكثر موضوع تكرارًا داخل المجموعة، إن وُجد وسم */
  topTopic: string | null;
  topTopicExams: number;
};

/**
 * وزن كل مسابقة (عامة وكل تخصص) داخل جامعة واحدة، على فكرة EZCrack:
 * الحصة من الامتحانات، عدد التمارين المسجلة، وأكثر موضوع يتكرر فيها.
 * مرتبة من الأكبر حصة إلى الأصغر.
 */
export function buildSpecialtyWeights(exams: ReviewExam[]): SpecialtyWeight[] {
  const groups = new Map<string, { name: string; list: ReviewExam[] }>();
  for (const exam of exams) {
    const id = exam.examType === "general" ? "general" : `s:${exam.specialtyName}`;
    const name = exam.examType === "general" ? "المسابقة العامة" : exam.specialtyName;
    const group = groups.get(id) ?? { name, list: [] };
    group.list.push(exam);
    groups.set(id, group);
  }
  return [...groups]
    .map(([id, { name, list }]) => {
      const stats = buildReviewStats(list);
      const years = list.map((exam) => exam.year);
      return {
        id,
        name,
        exams: list.length,
        share: exams.length ? Math.round((list.length / exams.length) * 100) : 0,
        exercises: list.reduce((n, exam) => n + exam.problems.length, 0),
        tagged: stats.taggedCount,
        firstYear: Math.min(...years),
        lastYear: Math.max(...years),
        topTopic: stats.topics[0]?.label ?? null,
        topTopicExams: stats.topics[0]?.exams.length ?? 0,
      };
    })
    .sort((a, b) => b.exams - a.exams || b.exercises - a.exercises || a.name.localeCompare(b.name, "ar"));
}

// ===== النموذج الاستشرافي =====

export const HALF_LIFE_YEARS = 3;
export const BACKTEST_K = 5;
const RECENT_YEARS = 3;
const TREND_THRESHOLD = 20;

const taggedOnly = (exams: ReviewExam[]) => exams.filter((exam) => examTags(exam).size > 0);

/**
 * مؤشر 0–100: متوسط بايزي لتكرار موضوع بأوزان تتناقص مع قدم السنة.
 * score = (Σ w·x + 1) / (Σ w + 2) حيث w = 0.5^(عمر السنة / نصف العمر)
 * و Beta(1,1) توزيع قبلي يمنع القيم المتطرفة عند قلة البيانات.
 * halfLife = Infinity يعطي كل السنوات الوزن نفسه.
 */
export function outlookScores(exams: ReviewExam[], halfLife = HALF_LIFE_YEARS) {
  const tagged = taggedOnly(exams);
  const latest = Math.max(...tagged.map((exam) => exam.year));
  const weighted = new Map<string, number>();
  let total = 0;
  for (const exam of tagged) {
    const weight = 0.5 ** ((latest - exam.year) / halfLife);
    total += weight;
    for (const key of examTags(exam).keys()) {
      weighted.set(key, (weighted.get(key) ?? 0) + weight);
    }
  }
  return new Map([...weighted].map(([key, w]) => [key, (w + 1) / (total + 2)]));
}

export type Trend = "up" | "down" | "stable" | "absent" | "unknown";

/** يقارن نسبة الظهور في آخر 3 سنوات متوفرة بما قبلها */
export function topicTrend(exams: ReviewExam[], key: string): Trend {
  const tagged = taggedOnly(exams);
  const recentYears = new Set(
    [...new Set(tagged.map((exam) => exam.year))].sort((a, b) => b - a).slice(0, RECENT_YEARS),
  );
  const recent = tagged.filter((exam) => recentYears.has(exam.year));
  const older = tagged.filter((exam) => !recentYears.has(exam.year));
  if (recent.length < MIN_TAGGED_EXAMS || older.length < MIN_TAGGED_EXAMS) return "unknown";
  const share = (list: ReviewExam[]) =>
    (list.filter((exam) => examTags(exam).has(key)).length / list.length) * 100;
  const now = share(recent);
  const before = share(older);
  if (now === 0 && before > 0) return "absent";
  if (now - before >= TREND_THRESHOLD) return "up";
  if (before - now >= TREND_THRESHOLD) return "down";
  return "stable";
}

/**
 * اختبار زمني: لكل سنة نختار أعلى 5 مواضيع من السنوات السابقة لها فقط،
 * ثم نحسب كم منها ظهر فعلًا في كل امتحان من تلك السنة.
 * يقارن النموذج الموزون بالتكرار البسيط. النتيجة null إذا لم تكف البيانات.
 */
export function backtest(exams: ReviewExam[]) {
  const tagged = taggedOnly(exams);
  const years = [...new Set(tagged.map((exam) => exam.year))].sort((a, b) => a - b);
  let model = 0;
  let simple = 0;
  let tested = 0;
  const testedYears: number[] = [];

  for (const year of years) {
    const past = tagged.filter((exam) => exam.year < year);
    if (past.length < MIN_TAGGED_EXAMS) continue;
    const pick = (halfLife: number) =>
      [...outlookScores(past, halfLife)]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, BACKTEST_K)
        .map(([key]) => key);
    const picks = [pick(HALF_LIFE_YEARS), pick(Infinity)];
    testedYears.push(year);
    for (const exam of tagged.filter((item) => item.year === year)) {
      const tags = examTags(exam);
      const [a, b] = picks.map((keys) => keys.filter((key) => tags.has(key)).length / keys.length);
      model += a;
      simple += b;
      tested += 1;
    }
  }

  if (tested === 0) return null;
  return {
    model: Math.round((model / tested) * 100),
    simple: Math.round((simple / tested) * 100),
    exams: tested,
    years: testedYears,
  };
}

/** روابط المواضيع التي ظهرت معًا في امتحانين على الأقل (معامل جاكار) */
export function topicLinks(topics: ReviewTopic[]) {
  const links: Array<{ a: string; b: string; count: number; jaccard: number }> = [];
  topics.forEach((first, i) => {
    const slugs = new Set(first.exams.map((exam) => exam.slug));
    for (const second of topics.slice(i + 1)) {
      const count = second.exams.filter((exam) => slugs.has(exam.slug)).length;
      if (count < 2) continue;
      const union = first.exams.length + second.exams.length - count;
      links.push({ a: first.key, b: second.key, count, jaccard: count / union });
    }
  });
  return links.sort((a, b) => b.jaccard - a.jaccard);
}

export type ExercisePattern = {
  key: string;
  /** وسوم النمط كما تظهر للمستخدم */
  labels: string[];
  exercises: number;
  exams: number;
  years: number[];
  lastYear: number;
  /**
   * درجة أولوية تاريخية شفافة (0–100):
   * 70 × حصة النمط من التمارين الموسومة + 30 × حداثته
   * (الحداثة تنخفض إلى النصف كل 3 سنوات منذ آخر ظهور).
   */
  priority: number;
};

/**
 * تجميع التمارين المتشابهة بالمعنى (QPredict/PaperSense/PYQ Patterns):
 * النمط هو مجموعة وسوم التمرين بعد توحيدها، فتتجمع التمارين ذات
 * المعنى الواحد ولو اختلف نصها، والتحليل على النمط لا على النص.
 */
export function buildExercisePatterns(exams: ReviewExam[]): ExercisePattern[] {
  const byKey = new Map<string, { labels: string[]; exercises: number; slugs: Set<string>; years: Set<number> }>();
  let taggedExercises = 0;
  for (const exam of exams) {
    for (const problem of exam.problems) {
      const tags = new Map<string, string>();
      for (const raw of problem.tags) {
        const { key, label } = normalizeReviewTopic(raw);
        if (label && !tags.has(key)) tags.set(key, label);
      }
      if (tags.size === 0) continue;
      taggedExercises += 1;
      const keys = [...tags.keys()].sort();
      const key = keys.join("|");
      const entry = byKey.get(key) ?? {
        labels: keys.map((item) => tags.get(item)!),
        exercises: 0,
        slugs: new Set<string>(),
        years: new Set<number>(),
      };
      entry.exercises += 1;
      entry.slugs.add(exam.slug);
      entry.years.add(exam.year);
      byKey.set(key, entry);
    }
  }
  const latest = Math.max(0, ...exams.map((exam) => exam.year));
  return [...byKey]
    .map(([key, entry]) => {
      const years = [...entry.years].sort((a, b) => a - b);
      const lastYear = years[years.length - 1];
      const share = taggedExercises ? entry.exercises / taggedExercises : 0;
      const recency = 0.5 ** ((latest - lastYear) / HALF_LIFE_YEARS);
      return {
        key,
        labels: entry.labels,
        exercises: entry.exercises,
        exams: entry.slugs.size,
        years,
        lastYear,
        priority: Math.round(70 * share + 30 * recency),
      };
    })
    .sort((a, b) => b.priority - a.priority || b.exercises - a.exercises);
}

export type CompetitionTiming = {
  years: number[];
  /** الفواصل بين سنوات المسابقات المتتالية */
  gaps: number[];
  medianGap: number | null;
  lastYear: number;
  /** تقدير السنة القادمة: آخر سنة + الفاصل الوسيط */
  predictedYear: number | null;
};

/** توقيت فتح المسابقة من سنوات المواضيع المنشورة فقط */
export function competitionTiming(exams: ReviewExam[]): CompetitionTiming {
  const years = [...new Set(exams.map((exam) => exam.year))].sort((a, b) => a - b);
  const gaps = years.slice(1).map((year, i) => year - years[i]);
  const sorted = [...gaps].sort((a, b) => a - b);
  const medianGap = sorted.length
    ? sorted.length % 2
      ? sorted[(sorted.length - 1) / 2]
      : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : null;
  const lastYear = years[years.length - 1] ?? 0;
  return {
    years,
    gaps,
    medianGap,
    lastYear,
    predictedYear: medianGap ? Math.round(lastYear + medianGap) : null,
  };
}
