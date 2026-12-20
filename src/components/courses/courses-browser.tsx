"use client";

import { useMemo, useState } from "react";
import type { CourseCardDTO } from "@/lib/courses";
import {
  CourseApplyModal,
  CourseCompactCard,
  CourseDetailModal,
} from "@/components/courses/course-card";

const MODE_FILTERS = [
  { key: "all", label: "الكل" },
  { key: "online_live", label: "مباشر عن بُعد" },
  { key: "recorded", label: "دروس مسجلة" },
  { key: "hybrid", label: "حضوري + عن بُعد" },
  { key: "onsite", label: "حضوري" },
];

export function CoursesBrowser({
  initialCourses,
  isDemoFallback = false,
}: {
  initialCourses: CourseCardDTO[];
  isDemoFallback?: boolean;
}) {
  const [courses, setCourses] = useState<CourseCardDTO[]>(initialCourses);
  const [query, setQuery] = useState("");
  const [modeFilter, setModeFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "rating" | "likes">(
    "featured",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (modeFilter !== "all" && c.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.professorName.toLowerCase().includes(q) ||
        (c.specialty || "").toLowerCase().includes(q) ||
        c.shortDesc.toLowerCase().includes(q)
      );
    });

    if (sortBy === "rating") {
      return [...list].sort(
        (a, b) => b.avgRating - a.avgRating || b.ratingsCount - a.ratingsCount,
      );
    }
    if (sortBy === "likes") {
      return [...list].sort((a, b) => b.likesCount - a.likesCount);
    }
    return list;
  }, [courses, query, modeFilter, sortBy]);

  const selectedCourse = courses.find((c) => c.id === selectedId) ?? null;

  function handleCourseUpdate(updated: CourseCardDTO) {
    setCourses((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  return (
    <div dir="rtl">
      {/* شريط البحث والفلترة الأنيق */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم الدورة، الأستاذ، أو التخصص..."
            className="h-9 w-full rounded-full border border-input bg-background px-4 text-xs outline-none transition focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "featured" | "rating" | "likes")
            }
            aria-label="الترتيب"
            className="h-9 rounded-full border border-input bg-background px-3 text-xs outline-none focus:border-primary"
          >
            <option value="featured">الأبرز والأحدث</option>
            <option value="rating">الأعلى تقييمًا</option>
            <option value="likes">الأكثر إعجابًا</option>
          </select>

          <button
            type="button"
            onClick={() => setApplyOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            + قدّم دورتك كأستاذ
          </button>
        </div>
      </div>

      {/* أزرار التصفية حسب نمط الدورة */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {MODE_FILTERS.map((f) => {
          const active = modeFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setModeFilter(f.key)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? "border-primary bg-primary/12 text-primary font-bold"
                  : "border-border/80 bg-card/50 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          );
        })}
        {isDemoFallback && (
          <span className="mr-auto text-[11px] text-amber-600 dark:text-amber-300">
            عرض أمثلة تجريبية (لا توجد دورات منشورة بعد)
          </span>
        )}
      </div>

      {/* شبكة البطاقات الصغيرة */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            لا توجد دورات مطابقة لبحثك
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            جرّب تغيير كلمات البحث أو اختيار نمط آخر.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCompactCard
              key={course.id}
              course={course}
              onSelect={(c) => setSelectedId(c.id)}
              onUpdate={handleCourseUpdate}
            />
          ))}
        </div>
      )}

      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedId(null)}
        onUpdate={handleCourseUpdate}
      />

      <CourseApplyModal open={applyOpen} onClose={() => setApplyOpen(false)} />
    </div>
  );
}
