// إحصاءات صفحة «ماذا أراجع؟» — دوال خالصة بلا قاعدة بيانات

export const MIN_TAGGED_EXAMS = 3;
export const MAX_TOPICS = 8;

export type ReviewExam = {
  slug: string;
  year: number;
  examNumber: number | null;
  problems: Array<{ tags: string[] }>;
};

export type ReviewTopic = {
  label: string;
  exams: ReviewExam[];
  years: number[];
};

function cleanTag(tag: string): string {
  return tag.normalize("NFKC").replace(/\s+/g, " ").trim();
}

/** يحسب كل موضوع مرة واحدة في كل امتحان، ويعرض ما تكرر في امتحانين على الأقل */
export function buildReviewStats(exams: ReviewExam[]) {
  const byKey = new Map<string, { forms: Map<string, number>; exams: ReviewExam[] }>();
  let taggedCount = 0;

  for (const exam of exams) {
    const examTags = new Map<string, string>();
    for (const raw of exam.problems.flatMap((problem) => problem.tags)) {
      const label = cleanTag(raw);
      if (label) examTags.set(label.toLocaleLowerCase("en"), label);
    }
    if (examTags.size === 0) continue;
    taggedCount += 1;

    for (const [key, label] of examTags) {
      const entry = byKey.get(key) ?? { forms: new Map<string, number>(), exams: [] };
      entry.forms.set(label, (entry.forms.get(label) ?? 0) + 1);
      entry.exams.push(exam);
      byKey.set(key, entry);
    }
  }

  const enough = taggedCount >= MIN_TAGGED_EXAMS;
  const topics: ReviewTopic[] = !enough
    ? []
    : [...byKey.values()]
        .filter((entry) => entry.exams.length >= 2)
        .map((entry) => ({
          // أكثر صيغة كتابة استعمالًا
          label: [...entry.forms].sort((a, b) => b[1] - a[1])[0][0],
          exams: entry.exams,
          years: [...new Set(entry.exams.map((exam) => exam.year))].sort((a, b) => a - b),
        }))
        .sort(
          (a, b) =>
            b.exams.length - a.exams.length ||
            b.years[b.years.length - 1] - a.years[a.years.length - 1] ||
            a.label.localeCompare(b.label, "ar"),
        )
        .slice(0, MAX_TOPICS);

  return { topics, enough, taggedCount, untaggedCount: exams.length - taggedCount };
}
