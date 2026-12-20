import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { PAID_COURSES_PUBLIC } from "@/lib/courses-flag";
import { DEMO_COURSES, listCoursesWithStats } from "@/lib/courses";
import { CoursesBrowser } from "@/components/courses/courses-browser";

// معاينة خاصة بالأدمين فقط — محمية بتخطيط /admin (ADMIN / SUPER_ADMIN)
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "معاينة الدورات المدفوعة — لوحة الإدارة",
  robots: { index: false, follow: false },
};

export default async function CoursesPreviewPage() {
  const session = await auth();
  const dbCourses = await listCoursesWithStats({
    userId: session?.user?.id ?? null,
    onlyPublished: true,
  });

  const isDemoFallback = dbCourses.length === 0;
  const courses = isDemoFallback ? DEMO_COURSES : dbCourses;

  return (
    <div dir="rtl" className="mx-auto max-w-5xl">
      {/* شريط حالة المعاينة */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/8 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-bold text-amber-700 dark:text-amber-300">
            🔒 للأدمن فقط
          </span>
          <span className="text-muted-foreground">
            {PAID_COURSES_PUBLIC
              ? "الميزة مفتوحة للجميع حاليًا."
              : "تظهر هذه الميزة لك في الصفحة الرئيسية وصفحة /courses فقط ولا يراها بقية المستخدمين."}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/admin/courses"
            className="rounded-full bg-primary px-3.5 py-1.5 font-bold text-primary-foreground transition hover:opacity-90"
          >
            + إدارة وإضافة الدورات
          </Link>
          <Link
            href="/courses"
            className="rounded-full border border-border bg-card px-3.5 py-1.5 font-semibold text-foreground transition hover:border-primary/50"
          >
            فتح صفحة /courses
          </Link>
          <Link
            href="/"
            className="rounded-full border border-border bg-card px-3.5 py-1.5 font-semibold text-muted-foreground transition hover:text-foreground"
          >
            معاينة في الرئيسية
          </Link>
        </div>
      </div>

      {/* عنوان القسم كما يظهر في الموقع */}
      <div className="mt-6">
        <div className="flex items-center gap-2">
          <span className="h-px w-6 bg-emerald-500/70" />
          <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">
            دورات مدفوعة بإشراف أساتذة
          </p>
        </div>
        <h2 className="mt-1.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          دورات الأساتذة في الرياضيات
        </h2>
        <p className="mt-1 max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
          بطاقات صغيرة ومميزة متناسقة مع تصميم المنصة — جرّب زر الإعجاب،
          التقييم بالنجوم، نافذة التفاصيل، وزر واتساب مباشرة.
        </p>
      </div>

      <div className="mt-5">
        <CoursesBrowser
          initialCourses={courses}
          isDemoFallback={isDemoFallback}
        />
      </div>
    </div>
  );
}
