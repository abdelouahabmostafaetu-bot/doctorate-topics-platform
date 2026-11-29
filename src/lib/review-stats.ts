// إحصاءات صفحة «ماذا أراجع؟» — دوال خالصة بلا قاعدة بيانات

export const MIN_TAGGED_EXAMS = 3;
export const MAX_TOP_TOPICS = 8;

export type ReviewExam = {
  slug: string;
  year: number;
  examNumber: number | null;
  examType: "general" | "specialty";
  specialtyName: string;
  problems: Array<{ tags: string[] }>;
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
    const label = raw.normalize("NFKC").replace(/\s+/g, " ").trim();
    const key = label.toLocaleLowerCase("en");
    if (label && !tags.has(key)) tags.set(key, label);
  }
  return tags;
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
