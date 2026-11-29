import Link from "next/link";
import {
  buildReviewStats,
  buildYearStats,
  examTags,
  MIN_TAGGED_EXAMS,
  type ReviewExam,
  type ReviewTopic,
} from "@/lib/review-stats";

const typeLabel = { general: "مسابقة عامة", specialty: "مسابقة تخصص" } as const;

function examName(exam: ReviewExam) {
  return exam.examNumber != null
    ? `موضوع ${String(exam.examNumber).padStart(2, "0")}`
    : "موضوع الامتحان";
}

function ExamLinks({ exams }: { exams: ReviewExam[] }) {
  return (
    <ul className="mt-1 divide-y">
      {exams.map((exam) => (
        <li key={exam.slug}>
          <Link href={`/topics/${exam.slug}`} className="group flex items-center gap-3 py-2 text-xs">
            <span className="w-11 shrink-0 text-center font-bold text-primary">{exam.year}</span>
            <span className="min-w-0 flex-1 transition group-hover:text-primary">
              {exam.specialtyName} · {examName(exam)}
            </span>
            <span className="shrink-0 text-muted-foreground group-hover:text-primary">←</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function TopTopic({ topic, tagged, yearCount }: { topic: ReviewTopic; tagged: number; yearCount: number }) {
  return (
    <li className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 dir="auto" className="min-w-0 break-words text-sm font-semibold">{topic.label}</h3>
        <span className="shrink-0 text-sm font-bold text-primary">{topic.percent}%</span>
      </div>
      <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary" style={{ width: `${topic.percent}%` }} />
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        في {topic.exams.length} من {tagged} امتحانًا موسومًا · في {topic.years.length} من {yearCount} سنوات: {topic.years.join("، ")}
      </p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        هامش تقريبي للنسبة: من {topic.low}% إلى {topic.high}%
      </p>
      <details className="mt-2">
        <summary className="cursor-pointer text-xs font-medium text-primary">حل التمارين</summary>
        <ExamLinks exams={topic.exams} />
      </details>
    </li>
  );
}

function Group({ title, exams }: { title: string; exams: ReviewExam[] }) {
  const stats = buildReviewStats(exams);
  return (
    <section className="mt-8">
      <h2 className="border-b pb-2 text-sm font-bold text-primary">{title}</h2>
      <p className="mt-2 text-[11px] text-muted-foreground">
        الامتحانات: {stats.total} · الموسومة: {stats.taggedCount} · بلا وسوم: {stats.untaggedCount}
      </p>

      {!stats.enough ? (
        <>
          <p className="mt-3 rounded-lg border bg-card p-3 text-xs">
            البيانات غير كافية لحساب النسب (أقل من {MIN_TAGGED_EXAMS} امتحانات موسومة).
          </p>
          <ExamLinks exams={exams} />
        </>
      ) : (
        <>
          {stats.taggedCount < 10 && (
            <p className="mt-2 text-[11px] text-muted-foreground">⚠️ عدد الامتحانات قليل، فتعامل مع النسب بحذر.</p>
          )}
          <h3 className="mt-3 text-xs font-bold">🏆 أهم المواضيع</h3>
          {stats.top.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">لم يتكرر أي موضوع في أكثر من امتحان.</p>
          ) : (
            <ol className="mt-2 space-y-3">
              {stats.top.map((topic) => (
                <TopTopic key={topic.key} topic={topic} tagged={stats.taggedCount} yearCount={stats.yearCount} />
              ))}
            </ol>
          )}
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-medium text-primary">
              جدول كل المواضيع ({stats.topics.length})
            </summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="py-2 text-start font-medium">الموضوع</th>
                    <th className="px-2 py-2 font-medium">الامتحانات</th>
                    <th className="px-2 py-2 font-medium">النسبة</th>
                    <th className="px-2 py-2 font-medium">آخر ظهور</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stats.topics.map((topic) => (
                    <tr key={topic.key}>
                      <td className="py-2"><bdi>{topic.label}</bdi></td>
                      <td className="px-2 text-center">{topic.exams.length}</td>
                      <td className="px-2 text-center">{topic.percent}%</td>
                      <td className="px-2 text-center">{topic.years[topic.years.length - 1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}

/** التقرير الكامل لجامعة واحدة */
export function ReviewReport({ exams }: { exams: ReviewExam[] }) {
  const years = buildYearStats(exams);
  const general = exams.filter((exam) => exam.examType === "general");
  const specialtyExams = exams.filter((exam) => exam.examType === "specialty");
  const specialties = [...new Set(specialtyExams.map((exam) => exam.specialtyName))].sort((a, b) =>
    a.localeCompare(b, "ar"),
  );
  const tagged = years.reduce((sum, row) => sum + row.tagged, 0);

  return (
    <>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["الامتحانات", exams.length],
          ["السنوات", years.length],
          ["التخصصات", specialties.length],
          ["الموسومة", `${tagged} من ${exams.length}`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border bg-card p-3 text-center">
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-base font-bold text-primary">{value}</dd>
          </div>
        ))}
      </dl>

      {general.length > 0 && <Group title="المسابقة العامة" exams={general} />}
      {specialties.map((name) => (
        <Group
          key={name}
          title={`تخصص: ${name}`}
          exams={specialtyExams.filter((exam) => exam.specialtyName === name)}
        />
      ))}

      <section className="mt-8">
        <h2 className="border-b pb-2 text-sm font-bold text-primary">📅 مواضيع كل امتحان حسب السنة</h2>
        {years.map((row) => (
          <details key={row.year} className="border-b py-3">
            <summary className="cursor-pointer text-xs font-medium">
              {row.year} — {row.exams.length} امتحانات (عامة: {row.general} · تخصص: {row.specialty})
            </summary>
            <ul className="mt-2 space-y-3">
              {row.exams.map((exam) => {
                const tags = [...examTags(exam)];
                return (
                  <li key={exam.slug}>
                    <Link href={`/topics/${exam.slug}`} className="text-xs font-semibold transition hover:text-primary">
                      {typeLabel[exam.examType]} · {exam.specialtyName} · {examName(exam)} ←
                    </Link>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {tags.length === 0 ? (
                        <span className="text-[11px] text-muted-foreground">بلا وسوم</span>
                      ) : (
                        tags.map(([key, label]) => (
                          <bdi key={key} className="rounded-md bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
                            {label}
                          </bdi>
                        ))
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </section>

      <p className="mt-6 text-center text-[11px] text-muted-foreground">
        هذه إحصاءات من الامتحانات المنشورة في المنصة، وليست توقعًا للامتحان القادم.
      </p>
    </>
  );
}
