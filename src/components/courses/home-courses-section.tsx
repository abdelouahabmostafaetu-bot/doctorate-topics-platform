"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CourseCardDTO } from "@/lib/courses";
import {
  CourseApplyModal,
  CourseCompactCard,
  CourseDetailModal,
} from "@/components/courses/course-card";

type HomeCoursesPayload = {
  visible: boolean;
  adminOnly: boolean;
  isAdmin?: boolean;
  isDemoFallback?: boolean;
  courses: CourseCardDTO[];
};

export function HomeCoursesSection() {
  const [data, setData] = useState<HomeCoursesPayload | null>(null);
  const [courses, setCourses] = useState<CourseCardDTO[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/courses/home", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: HomeCoursesPayload | null) => {
        if (!active || !payload?.visible) return;
        setData(payload);
        setCourses(payload.courses ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!data?.visible || courses.length === 0) return null;

  const selectedCourse = courses.find((c) => c.id === selectedId) ?? null;

  function handleCourseUpdate(updated: CourseCardDTO) {
    setCourses((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  return (
    <section
      dir="rtl"
      aria-labelledby="home-paid-courses-heading"
      className="mt-10 sm:mt-12"
    >
      {/* ترويسة متناسقة تمامًا مع بقية أقسام الصفحة الرئيسية */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-px w-5 bg-emerald-500/70" />
            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground">
              دورات مدفوعة بإشراف أساتذة
            </p>
            {data.adminOnly && (
              <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                🔒 للأدمن فقط
              </span>
            )}
          </div>
          <h2
            id="home-paid-courses-heading"
            className="mt-1 text-base font-bold tracking-tight text-foreground sm:text-lg"
          >
            دورات الأساتذة
          </h2>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold">
          {data.isAdmin && (
            <Link
              href="/admin/courses"
              className="text-muted-foreground transition hover:text-foreground"
            >
              إدارة الدورات
            </Link>
          )}
          <Link
            href="/courses"
            className="text-primary transition hover:underline"
          >
            كل الدورات ←
          </Link>
        </div>
      </div>

      {/* بطاقات صغيرة ومميزة: تمرير أفقي أنيق في الهاتف، وشبكة 3 أعمدة في الحاسوب */}
      <div className="mt-3.5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-3.5 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
        {courses.slice(0, 3).map((course) => (
          <div
            key={course.id}
            className="w-[82vw] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none"
          >
            <CourseCompactCard
              course={course}
              onSelect={(c) => setSelectedId(c.id)}
              onUpdate={handleCourseUpdate}
            />
          </div>
        ))}
      </div>

      {/* شريط خفيف للأساتذة الراغبين في تقديم دورة */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-border/80 bg-card/40 px-3.5 py-2.5 text-xs">
        <p className="text-muted-foreground">
          {data.isDemoFallback
            ? "هذه دورات تجريبية للمعاينة — أضف أول دورة حقيقية من لوحة الإدارة."
            : "هل أنت أستاذ وتقدّم دورة تحضيرية في الرياضيات؟"}
        </p>
        <div className="flex items-center gap-2">
          {data.isDemoFallback && (
            <Link
              href="/admin/courses"
              className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-primary-foreground transition hover:opacity-90"
            >
              + إضافة دورة
            </Link>
          )}
          <button
            type="button"
            onClick={() => setApplyOpen(true)}
            className="rounded-full border border-border px-3 py-1 text-[11px] font-semibold text-foreground transition hover:border-primary/50 hover:text-primary"
          >
            طلب نشر دورة
          </button>
        </div>
      </div>

      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedId(null)}
        onUpdate={handleCourseUpdate}
      />

      <CourseApplyModal open={applyOpen} onClose={() => setApplyOpen(false)} />
    </section>
  );
}
