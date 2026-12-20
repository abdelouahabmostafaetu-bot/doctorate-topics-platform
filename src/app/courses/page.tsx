import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import {
  canViewPaidCourses,
  isAdminRole,
  PAID_COURSES_PUBLIC,
} from "@/lib/courses-flag";
import { DEMO_COURSES, listCoursesWithStats } from "@/lib/courses";
import { CoursesBrowser } from "@/components/courses/courses-browser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "https://docmathdz.dev/courses" },
  title: "دورات الأساتذة المدفوعة — DocMath DZ",
  description:
    "دورات تحضيرية مدفوعة في الرياضيات يقدمها أساتذة مختصون، مع شرح مفصل وتواصل مباشر عبر واتساب وتقييمات الطلبة.",
  robots: PAID_COURSES_PUBLIC
    ? undefined
    : { index: false, follow: false },
};

export default async function CoursesPage() {
  const session = await auth();
  const role = session?.user?.role;
  if (!canViewPaidCourses(role)) {
    notFound();
  }

  const isAdmin = isAdminRole(role);
  const dbCourses = await listCoursesWithStats({
    userId: session?.user?.id ?? null,
    onlyPublished: true,
  });

  // الأمثلة التجريبية تظهر للأدمن فقط عند عدم وجود دورات حقيقية بعد
  const isDemoFallback = dbCourses.length === 0 && isAdmin;
  const courses = isDemoFallback ? DEMO_COURSES : dbCourses;

  return (
    <div dir="rtl" className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-px w-6 bg-emerald-500/70" />
            <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">
              دورات مدفوعة بإشراف أساتذة
            </p>
            {!PAID_COURSES_PUBLIC && (
              <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                🔒 مرئية للأدمن فقط حاليًا
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            دورات الأساتذة في الرياضيات
          </h1>
          <p className="mt-1.5 max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
            اختر الدورة المناسبة لك، اطّلع على المحاور والسعر والتقييمات، وتواصل
            مباشرة مع الأستاذ عبر واتساب.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {isAdmin && (
            <Link
              href="/admin/courses"
              className="rounded-full border border-border px-3.5 py-1.5 font-semibold text-foreground transition hover:border-primary/50 hover:text-primary"
            >
              إدارة الدورات
            </Link>
          )}
          <Link
            href="/"
            className="rounded-full border border-border px-3.5 py-1.5 font-semibold text-muted-foreground transition hover:text-foreground"
          >
            الرئيسية
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <CoursesBrowser
          initialCourses={courses}
          isDemoFallback={isDemoFallback}
        />
      </div>
    </div>
  );
}
