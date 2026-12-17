import data from "@/data/algeria-problem-tags.json";
import type { ReviewExam } from "./review-stats";

/**
 * طبقة وسوم ثابتة لتمارين مسابقات الدكتوراه الجزائرية (قاموس v3، 2026-12-17).
 *
 * الهوية: slug الموضوع + موضع التمرين داخل الموضوع (occurrence، يبدأ من 1)،
 * لأن 45 مفتاح (slug + problemNumber) مكررة في مواضيع مدمجة تعيد الترقيم.
 * لا نعدّل أي تمرين ولا قاعدة البيانات: نستبدل الوسوم في الذاكرة لصفحة
 * التحليل فقط، وبشرط تطابق رقم التمرين وعنوانه مع الطبقة الثابتة؛
 * عند أي اختلاف (تعديل/إعادة ترتيب في القاعدة) نُبقي وسوم القاعدة كما هي.
 */

type TaggedProblem = { n: number; title: string; tags: string[] };

const topics = (data as { topics: Record<string, TaggedProblem[]> }).topics;

export function applyAlgeriaTags(exam: ReviewExam): ReviewExam {
  const tagged = topics[exam.slug];
  if (!tagged || tagged.length !== exam.problems.length) return exam;

  const problems = exam.problems.map((problem, index) => {
    const entry = tagged[index];
    if (!entry || entry.n !== problem.problemNumber || entry.title !== problem.title) {
      return problem;
    }
    return { ...problem, tags: entry.tags };
  });

  return { ...exam, problems };
}
