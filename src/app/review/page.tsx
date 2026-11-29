import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getTopicScope } from "@/lib/topic-scope";
import { buildReviewStats, type ReviewExam } from "@/lib/review-stats";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "ماذا أراجع؟ — منصة مواضيع دكتوراه الرياضيات",
  robots: { index: false, follow: false },
};

const selectClass =
  "max-w-full cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[220px]";

type SearchParams = { university?: string; type?: string; specialty?: string };

function ExamList({ exams }: { exams: ReviewExam[] }) {
  return (
    <ul className="divide-y">
      {exams.map((exam) => (
        <li key={exam.slug}>
          <Link
            href={`/topics/${exam.slug}`}
            className="group flex items-center gap-3 py-2.5 text-xs"
          >
            <span className="w-11 shrink-0 text-center font-bold text-primary">{exam.year}</span>
            <span className="min-w-0 flex-1 transition group-hover:text-primary">
              {exam.examNumber != null
                ? `موضوع ${String(exam.examNumber).padStart(2, "0")}`
                : "موضوع الامتحان"}
              {" · "}
              {exam.problems.length} تمارين
            </span>
            <span className="shrink-0 text-muted-foreground group-hover:text-primary">←</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  // متاحة للإدارة فقط إلى أن يتم التحقق من دقة النتائج
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/review");
  const role = session.user.role;
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") redirect("/");

  const sp = await searchParams;
  const scope = await getTopicScope("local");
  const university = scope.universities.find((item) => item.slug === sp.university) ?? null;
  const examType = sp.type === "general" || sp.type === "specialty" ? sp.type : null;
  const specialty = scope.specialties.find((item) => item.slug === sp.specialty) ?? null;
  const needsSpecialty = examType === "specialty" && !specialty;
  const ready = Boolean(university && examType && !needsSpecialty);

  const exams: ReviewExam[] =
    university && examType && ready
      ? await prisma.topic.findMany({
          where: {
            status: "published",
            universityId: university.id,
            examType,
            ...(specialty ? { specialtyId: specialty.id } : {}),
          },
          orderBy: [{ year: "desc" }, { examNumber: "asc" }],
          select: {
            slug: true,
            year: true,
            examNumber: true,
            problems: { select: { tags: true } },
          },
        })
      : [];
  const stats = buildReviewStats(exams);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-base font-bold">🎯 ماذا أراجع؟</h1>
      <p className="mt-1 text-[11px] text-muted-foreground">
        المواضيع الأكثر تكرارًا في امتحانات الدكتوراه السابقة · معاينة للإدارة
      </p>

      <form method="get" action="/review" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <select name="university" required defaultValue={university?.slug ?? ""} className={selectClass} aria-label="الجامعة">
          <option value="">🏛️ اختر الجامعة</option>
          {scope.universities.map((item) => <option key={item.slug} value={item.slug}>{item.nameAr}</option>)}
        </select>
        <select name="type" required defaultValue={examType ?? ""} className={selectClass} aria-label="نوع المسابقة">
          <option value="">📝 نوع المسابقة</option>
          <option value="general">مسابقة عامة</option>
          <option value="specialty">مسابقة تخصص</option>
        </select>
        <select name="specialty" defaultValue={specialty?.slug ?? ""} className={selectClass} aria-label="التخصص">
          <option value="">🧭 كل التخصصات</option>
          {scope.specialties.map((item) => <option key={item.slug} value={item.slug}>{item.nameAr}</option>)}
        </select>
        <button type="submit" className="rounded-full bg-primary px-4 py-1 text-[11px] font-medium text-primary-foreground transition hover:opacity-90">عرض</button>
      </form>

      <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />

      {!ready ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {needsSpecialty && university
            ? "اختر التخصص لعرض مواضيع مسابقة التخصص"
            : "اختر الجامعة ونوع المسابقة"}
        </p>
      ) : exams.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          لا توجد امتحانات منشورة لهذا الاختيار
        </p>
      ) : (
        <>
          <p className="mt-3 text-[11px] text-muted-foreground">
            الامتحانات: {exams.length} · الموسومة: {stats.taggedCount} · بلا وسوم: {stats.untaggedCount}
          </p>

          {!stats.enough ? (
            <>
              <p className="mt-4 rounded-lg border bg-card p-4 text-sm">
                البيانات غير كافية لترتيب المواضيع. هذه الامتحانات المتوفرة:
              </p>
              <div className="mt-2">
                <ExamList exams={exams} />
              </div>
            </>
          ) : stats.topics.length === 0 ? (
            <>
              <p className="mt-4 rounded-lg border bg-card p-4 text-sm">
                لم يتكرر أي موضوع في أكثر من امتحان. هذه الامتحانات المتوفرة:
              </p>
              <div className="mt-2">
                <ExamList exams={exams} />
              </div>
            </>
          ) : (
            <ol className="mt-3 space-y-3">
              {stats.topics.map((topic) => (
                <li key={topic.label} className="rounded-lg border bg-card p-4 shadow-sm">
                  <h2 dir="auto" className="text-sm font-semibold">{topic.label}</h2>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    ظهر في {topic.exams.length} من {stats.taggedCount} امتحانات موسومة · {topic.years.join("، ")}
                  </p>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs font-medium text-primary">
                      حل التمارين
                    </summary>
                    <div className="mt-1">
                      <ExamList exams={topic.exams} />
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          )}

          <p className="mt-6 text-center text-[11px] text-muted-foreground">
            هذه إحصاءات من الامتحانات السابقة، وليست توقعًا للامتحان القادم.
          </p>
        </>
      )}
    </div>
  );
}
