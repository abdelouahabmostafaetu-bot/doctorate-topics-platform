import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getTopicScope } from "@/lib/topic-scope";
import { ReviewLab } from "@/components/review/review-lab";
import type { ReviewExam } from "@/lib/review-stats";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "تحليل امتحانات الدكتوراه — منصة مواضيع دكتوراه الرياضيات",
  robots: { index: false, follow: false },
};

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ university?: string }>;
}) {
  // متاحة للإدارة فقط إلى أن يتم التحقق من دقة النتائج
  const session = await auth();
  if (!session?.user) redirect("/signin?callbackUrl=/review");
  const role = session.user.role;
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") redirect("/");

  const sp = await searchParams;
  const scope = await getTopicScope("local");
  const university = scope.universities.find((item) => item.slug === sp.university) ?? null;

  const exams: ReviewExam[] = university
    ? (
        await prisma.topic.findMany({
          where: { status: "published", universityId: university.id },
          orderBy: [{ year: "desc" }, { examNumber: "asc" }],
          select: {
            slug: true,
            year: true,
            examNumber: true,
            examType: true,
            specialty: { select: { nameAr: true } },
            problems: { select: { tags: true, problemNumber: true, title: true } },
          },
        })
      ).map(({ specialty, ...topic }) => ({ ...topic, specialtyName: specialty.nameAr }))
    : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-base font-bold">🧬 تحليل امتحانات الدكتوراه</h1>
      <p className="mt-1 text-[11px] text-muted-foreground">
        أنماط السنوات السابقة واستشراف المواضيع الجديرة بالمراجعة · معاينة للإدارة
      </p>

      <form method="get" action="/review" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <select
          name="university"
          required
          key={university?.slug ?? ""}
          defaultValue={university?.slug ?? ""}
          className="max-w-full cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[320px]"
          aria-label="الجامعة"
        >
          <option value="">🏛️ اختر الجامعة</option>
          {scope.universities.map((item) => <option key={item.slug} value={item.slug}>{item.nameAr}</option>)}
        </select>
        <button type="submit" className="rounded-full bg-primary px-4 py-1 text-[11px] font-medium text-primary-foreground transition hover:opacity-90">استكشاف</button>
      </form>

      <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />

      {!university ? (
        <p className="py-16 text-center text-sm text-muted-foreground">اختر جامعة لعرض إحصائياتها</p>
      ) : exams.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">لا توجد امتحانات منشورة لهذه الجامعة</p>
      ) : (
        <ReviewLab key={university.slug} exams={exams} />
      )}
    </div>
  );
}
