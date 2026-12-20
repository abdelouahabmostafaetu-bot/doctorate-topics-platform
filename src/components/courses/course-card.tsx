"use client";

import { useState } from "react";
import {
  buildWhatsAppUrl,
  formatCoursePrice,
  getCourseModeLabel,
  type CourseCardDTO,
} from "@/lib/courses";

const ACCENT_STYLES: Record<
  string,
  {
    topBar: string;
    pill: string;
    avatar: string;
    price: string;
  }
> = {
  emerald: {
    topBar: "from-emerald-500/80 via-teal-400/70 to-transparent",
    pill: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    avatar:
      "bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/25 dark:text-emerald-300",
    price:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  sky: {
    topBar: "from-sky-500/80 via-cyan-400/70 to-transparent",
    pill: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    avatar: "bg-sky-500/12 text-sky-700 ring-1 ring-sky-500/25 dark:text-sky-300",
    price: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  amber: {
    topBar: "from-amber-500/80 via-yellow-400/70 to-transparent",
    pill: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    avatar:
      "bg-amber-500/12 text-amber-700 ring-1 ring-amber-500/25 dark:text-amber-300",
    price:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  violet: {
    topBar: "from-violet-500/80 via-purple-400/70 to-transparent",
    pill: "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    avatar:
      "bg-violet-500/12 text-violet-700 ring-1 ring-violet-500/25 dark:text-violet-300",
    price:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  rose: {
    topBar: "from-rose-500/80 via-pink-400/70 to-transparent",
    pill: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    avatar:
      "bg-rose-500/12 text-rose-700 ring-1 ring-rose-500/25 dark:text-rose-300",
    price: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
};

function getAccent(color?: string) {
  return ACCENT_STYLES[color || "emerald"] ?? ACCENT_STYLES.emerald;
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(أ\.د\.|د\.|أ\.|الأستاذة|الأستاذ)\s*/u, "")
    .trim();
  return (cleaned[0] || name[0] || "أ").toUpperCase();
}

export function WhatsAppIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function HeartIcon({ filled, size = 14 }: { filled: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

function StarIcon({ filled, size = 13 }: { filled: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function CourseCompactCard({
  course,
  onSelect,
  onUpdate,
}: {
  course: CourseCardDTO;
  onSelect: (course: CourseCardDTO) => void;
  onUpdate: (updated: CourseCardDTO) => void;
}) {
  const [liking, setLiking] = useState(false);
  const accent = getAccent(course.accentColor);
  const priceLabel = formatCoursePrice(course.priceDzd, course.priceNote);
  const waUrl = buildWhatsAppUrl(
    course.whatsapp,
    course.title,
    course.professorName,
  );

  async function handleToggleLike(e: React.MouseEvent) {
    e.stopPropagation();
    if (liking) return;

    if (course.isDemo || course.isStatic) {
      const nextLiked = !course.likedByMe;
      onUpdate({
        ...course,
        likedByMe: nextLiked,
        likesCount: Math.max(0, course.likesCount + (nextLiked ? 1 : -1)),
      });
      return;
    }

    setLiking(true);
    try {
      const res = await fetch(`/api/courses/${course.id}/like`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          liked: boolean;
          likesCount: number;
        };
        onUpdate({
          ...course,
          likedByMe: data.liked,
          likesCount: data.likesCount,
        });
      }
    } finally {
      setLiking(false);
    }
  }

  return (
    <article
      dir="rtl"
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      {/* شريط لوني علوي رقيق ومتناسق */}
      <div
        aria-hidden
        className={`h-[2.5px] w-full bg-gradient-to-l ${accent.topBar}`}
      />
      {course.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={course.imageUrl}
          alt={course.title}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover object-top"
        />
      )}

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {/* الصف العلوي: نمط الدورة + التخصص + السعر */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${accent.pill}`}
            >
              {getCourseModeLabel(course.mode)}
            </span>
            {course.specialty && (
              <span className="truncate text-[10px] font-medium text-muted-foreground">
                {course.specialty}
              </span>
            )}
            {course.isDemo && (
              <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-amber-600 dark:text-amber-300">
                مثال
              </span>
            )}
          </div>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${accent.price}`}
          >
            {priceLabel}
          </span>
        </div>

        {/* عنوان الدورة */}
        <button
          type="button"
          onClick={() => onSelect(course)}
          className="mt-2.5 text-right text-[14px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2"
        >
          {course.title}
        </button>

        {/* الأستاذ */}
        <div className="mt-2 flex items-center gap-2">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${accent.avatar}`}
          >
            {getInitials(course.professorName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground/90">
              {course.professorName}
            </p>
            {course.professorTitle && (
              <p className="truncate text-[10px] text-muted-foreground">
                {course.professorTitle}
              </p>
            )}
          </div>
        </div>

        {/* وصف مختصر */}
        <p className="mt-2.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
          {course.shortDesc}
        </p>

        {/* شريط معلومات صغيرة (المدة / المقاعد) */}
        {(course.durationText || course.seatsText || course.level) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-muted-foreground">
            {course.durationText && <span>⏱ {course.durationText}</span>}
            {course.level && <span>🎯 {course.level}</span>}
            {course.seatsText && (
              <span className="font-medium text-amber-600 dark:text-amber-400">
                • {course.seatsText}
              </span>
            )}
          </div>
        )}

        {/* الشريط السفلي: الإعجاب + التقييم + التفاصيل + واتساب */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
            {/* الإعجاب والتقييم */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleLike}
                disabled={liking}
                title={course.likedByMe ? "إزالة الإعجاب" : "أعجبني"}
                className={`inline-flex h-7 items-center gap-1 rounded-full border px-2 text-[11px] font-semibold transition ${
                  course.likedByMe
                    ? "border-rose-500/40 bg-rose-500/12 text-rose-600 dark:text-rose-400"
                    : "border-border/70 bg-background/50 text-muted-foreground hover:border-rose-500/40 hover:text-rose-500"
                }`}
              >
                <HeartIcon filled={course.likedByMe} size={12} />
                <span>{course.likesCount}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelect(course)}
                title="تقييم الدورة"
                className="inline-flex h-7 items-center gap-1 rounded-full border border-border/70 bg-background/50 px-2 text-[11px] font-semibold text-amber-600 transition hover:border-amber-400/50 dark:text-amber-400"
              >
                <StarIcon filled={course.avgRating > 0} size={12} />
                <span>
                  {course.ratingsCount > 0 ? course.avgRating.toFixed(1) : "جديد"}
                </span>
                {course.ratingsCount > 0 && (
                  <span className="text-[10px] font-normal text-muted-foreground">
                    ({course.ratingsCount})
                  </span>
                )}
              </button>
            </div>

            {/* أزرار التفاصيل وواتساب */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelect(course)}
                className="inline-flex h-7 items-center rounded-full border border-border/80 px-2.5 text-[11px] font-semibold text-foreground/90 transition hover:border-primary/50 hover:text-primary"
              >
                التفاصيل
              </button>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (course.isDemo || course.isStatic) {
                      e.preventDefault();
                      onSelect(course);
                    }
                  }}
                  title="مراسلة الأستاذ عبر واتساب"
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/12 px-2.5 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  <WhatsAppIcon size={12} />
                  <span>واتساب</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function CourseDetailModal({
  course,
  onClose,
  onUpdate,
}: {
  course: CourseCardDTO | null;
  onClose: () => void;
  onUpdate: (updated: CourseCardDTO) => void;
}) {
  const [hoverStar, setHoverStar] = useState(0);
  const [savingStar, setSavingStar] = useState(false);
  const [savingLike, setSavingLike] = useState(false);
  const [ratingMsg, setRatingMsg] = useState<string | null>(null);

  if (!course) return null;

  const accent = getAccent(course.accentColor);
  const priceLabel = formatCoursePrice(course.priceDzd, course.priceNote);
  const waUrl = buildWhatsAppUrl(
    course.whatsapp,
    course.title,
    course.professorName,
  );

  async function handleLike() {
    if (!course || savingLike) return;
    if (course.isDemo || course.isStatic) {
      const nextLiked = !course.likedByMe;
      onUpdate({
        ...course,
        likedByMe: nextLiked,
        likesCount: Math.max(0, course.likesCount + (nextLiked ? 1 : -1)),
      });
      return;
    }

    setSavingLike(true);
    try {
      const res = await fetch(`/api/courses/${course.id}/like`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          liked: boolean;
          likesCount: number;
        };
        onUpdate({
          ...course,
          likedByMe: data.liked,
          likesCount: data.likesCount,
        });
      }
    } finally {
      setSavingLike(false);
    }
  }

  async function handleRate(stars: number) {
    if (!course || savingStar) return;
    setRatingMsg(null);

    if (course.isDemo || course.isStatic) {
      const hadRating = course.myRating !== null;
      const nextCount = hadRating ? course.ratingsCount : course.ratingsCount + 1;
      const prevSum = course.avgRating * course.ratingsCount;
      const nextSum = hadRating
        ? prevSum - (course.myRating ?? 0) + stars
        : prevSum + stars;
      const nextAvg = Math.round((nextSum / Math.max(1, nextCount)) * 10) / 10;
      onUpdate({
        ...course,
        myRating: stars,
        avgRating: nextAvg,
        ratingsCount: nextCount,
      });
      setRatingMsg(`تم تسجيل تقييمك (${stars}/5) — معاينة`);
      return;
    }

    setSavingStar(true);
    try {
      const res = await fetch(`/api/courses/${course.id}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          myRating: number;
          avgRating: number;
          ratingsCount: number;
        };
        onUpdate({
          ...course,
          myRating: data.myRating,
          avgRating: data.avgRating,
          ratingsCount: data.ratingsCount,
        });
        setRatingMsg(`شكرًا! تم حفظ تقييمك (${data.myRating}/5)`);
      }
    } finally {
      setSavingStar(false);
    }
  }

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-border bg-card shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden
          className={`h-1 w-full bg-gradient-to-l ${accent.topBar}`}
        />

        <div className="p-5 sm:p-6">
          {/* الرأس */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${accent.pill}`}
              >
                {getCourseModeLabel(course.mode)}
              </span>
              {course.specialty && (
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
                  {course.specialty}
                </span>
              )}
              {course.level && (
                <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
                  {course.level}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/80 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              ✕
            </button>
          </div>

          <h2
            id="course-modal-title"
            className="mt-3 text-lg font-bold leading-snug text-foreground sm:text-xl"
          >
            {course.title}
          </h2>

          {/* بطاقة الأستاذ + السعر */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/50 p-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${accent.avatar}`}
              >
                {getInitials(course.professorName)}
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">
                  {course.professorName}
                </p>
                {course.professorTitle && (
                  <p className="text-xs text-muted-foreground">
                    {course.professorTitle}
                  </p>
                )}
              </div>
            </div>
            <div className="text-left">
              <p className="text-[10px] text-muted-foreground">سعر الدورة</p>
              <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                {priceLabel}
              </p>
            </div>
          </div>

          {/* المعلومات السريعة */}
          {(course.durationText ||
            course.scheduleText ||
            course.startDateText ||
            course.seatsText) && (
            <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
              {course.durationText && (
                <div className="rounded-xl border border-border/60 bg-background/40 px-3 py-2">
                  <span className="block text-[10px] text-muted-foreground">
                    المدة والحصص
                  </span>
                  <span className="font-semibold text-foreground">
                    {course.durationText}
                  </span>
                </div>
              )}
              {course.scheduleText && (
                <div className="rounded-xl border border-border/60 bg-background/40 px-3 py-2">
                  <span className="block text-[10px] text-muted-foreground">
                    التوقيت
                  </span>
                  <span className="font-semibold text-foreground">
                    {course.scheduleText}
                  </span>
                </div>
              )}
              {course.startDateText && (
                <div className="rounded-xl border border-border/60 bg-background/40 px-3 py-2">
                  <span className="block text-[10px] text-muted-foreground">
                    بداية الدورة
                  </span>
                  <span className="font-semibold text-foreground">
                    {course.startDateText}
                  </span>
                </div>
              )}
              {course.seatsText && (
                <div className="rounded-xl border border-border/60 bg-background/40 px-3 py-2">
                  <span className="block text-[10px] text-muted-foreground">
                    الحالة
                  </span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    {course.seatsText}
                  </span>
                </div>
              )}
            </div>
          )}

          {course.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={course.imageUrl}
              alt={course.title}
              loading="lazy"
              className="mt-4 w-full rounded-2xl border border-border/70 object-cover"
            />
          )}

          {/* الشرح الكامل */}
          <div className="mt-4">
            <h3 className="text-xs font-bold tracking-wide text-muted-foreground">
              شرح الدورة
            </h3>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-7 text-foreground/90">
              {course.description}
            </p>
          </div>

          {/* محاور الدورة */}
          {course.syllabus.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-bold tracking-wide text-muted-foreground">
                محاور البرنامج
              </h3>
              <ul className="mt-2 space-y-1.5">
                {course.syllabus.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="flex items-start gap-2 text-xs leading-6 text-foreground/90"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/12 text-[10px] font-bold text-primary">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* التفاعل: الإعجاب + التقييم بالنجوم */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/50 px-3.5 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLike}
                disabled={savingLike}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition ${
                  course.likedByMe
                    ? "border-rose-500/40 bg-rose-500/12 text-rose-600 dark:text-rose-400"
                    : "border-border bg-card text-foreground hover:border-rose-500/40 hover:text-rose-500"
                }`}
              >
                <HeartIcon filled={course.likedByMe} size={14} />
                <span>{course.likedByMe ? "أعجبتك" : "إعجاب"}</span>
                <span className="opacity-80">({course.likesCount})</span>
              </button>
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1">
                <span className="ml-1.5 text-[11px] text-muted-foreground">
                  قيّم الدورة:
                </span>
                {[1, 2, 3, 4, 5].map((n) => {
                  const active = (hoverStar || course.myRating || 0) >= n;
                  return (
                    <button
                      key={n}
                      type="button"
                      disabled={savingStar}
                      onMouseEnter={() => setHoverStar(n)}
                      onMouseLeave={() => setHoverStar(0)}
                      onClick={() => handleRate(n)}
                      aria-label={`تقييم ${n} من 5`}
                      className={`p-0.5 transition-transform hover:scale-115 ${
                        active
                          ? "text-amber-500"
                          : "text-muted-foreground/40 hover:text-amber-400"
                      }`}
                    >
                      <StarIcon filled={active} size={17} />
                    </button>
                  );
                })}
                <span className="mr-1.5 text-xs font-bold text-foreground">
                  {course.ratingsCount > 0
                    ? `${course.avgRating.toFixed(1)} (${course.ratingsCount})`
                    : "—"}
                </span>
              </div>
              {ratingMsg && (
                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {ratingMsg}
                </p>
              )}
            </div>
          </div>

          {/* طرق التواصل مع الأستاذ */}
          <div className="mt-5">
            <h3 className="text-xs font-bold tracking-wide text-muted-foreground">
              التواصل والتسجيل مع الأستاذ
            </h3>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {waUrl && (
                <a
                  href={course.isDemo ? undefined : waUrl}
                  target={course.isDemo ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  onClick={
                    course.isDemo
                      ? (e) => {
                          e.preventDefault();
                        }
                      : undefined
                  }
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 ${
                    course.isDemo ? "cursor-not-allowed opacity-75" : ""
                  }`}
                >
                  <WhatsAppIcon size={15} />
                  <span>
                    {course.isDemo
                      ? "واتساب الأستاذ (مثال معاينة)"
                      : "مراسلة الأستاذ عبر واتساب"}
                  </span>
                </a>
              )}

              {course.phone && (
                <a
                  href={`tel:${course.phone}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border px-3.5 text-xs font-semibold text-foreground transition hover:border-primary/50"
                >
                  📞 {course.phone}
                </a>
              )}
              {course.telegram && (
                <a
                  href={
                    course.telegram.startsWith("http")
                      ? course.telegram
                      : `https://t.me/${course.telegram.replace(/^@/, "")}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/20 dark:text-sky-300"
                >
                  تيليجرام
                </a>
              )}
              {course.facebook && (
                <a
                  href={course.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-blue-400/40 bg-blue-500/10 px-3.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-500/20 dark:text-blue-300"
                >
                  فيسبوك
                </a>
              )}
              {course.email && (
                <a
                  href={`mailto:${course.email}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border px-3.5 text-xs font-semibold text-foreground transition hover:border-primary/50"
                >
                  البريد الإلكتروني
                </a>
              )}
              {course.officialUrl && (
                <a
                  href={course.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border px-3.5 text-xs font-semibold text-foreground transition hover:border-primary/50"
                >
                  الرابط الرسمي ↗
                </a>
              )}
            </div>
            <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
              التواصل والاتفاق والدفع يتم مباشرة مع الأستاذ دون وساطة مالية من
              المنصة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CourseApplyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [professorName, setProfessorName] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [priceNote, setPriceNote] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/courses/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professorName,
          courseTitle,
          specialty,
          whatsapp,
          priceNote,
          description,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "تعذّر إرسال الطلب، حاول مجددًا.");
        return;
      }
      setSuccess(true);
      setProfessorName("");
      setCourseTitle("");
      setSpecialty("");
      setWhatsapp("");
      setPriceNote("");
      setDescription("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-course-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="apply-course-modal-title"
              className="text-base font-bold text-foreground sm:text-lg"
            >
              طلب نشر دورة مدفوعة
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              للأساتذة والباحثين — يُراجع الطلب قبل نشره على المنصة.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-muted"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
              تم استلام طلبك بنجاح ✓
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              سنراجع تفاصيل الدورة ونتواصل معك عبر واتساب قريبًا.
            </p>
            <button
              type="button"
              onClick={() => {
                setSuccess(false);
                onClose();
              }}
              className="mt-3 rounded-full bg-primary px-5 py-2 text-xs font-bold text-primary-foreground"
            >
              إغلاق
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-xs">
                <span className="font-semibold">اسم الأستاذ *</span>
                <input
                  required
                  value={professorName}
                  onChange={(e) => setProfessorName(e.target.value)}
                  placeholder="د. فلان الفلاني"
                  className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                />
              </label>
              <label className="grid gap-1 text-xs">
                <span className="font-semibold">التخصص</span>
                <input
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="الجبر، التحليل، المعادلات..."
                  className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                />
              </label>
            </div>

            <label className="grid gap-1 text-xs">
              <span className="font-semibold">عنوان الدورة *</span>
              <input
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="مثال: تحضير مسابقة الدكتوراه — الجبر الخطي"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-xs">
                <span className="font-semibold">رقم واتساب أو رابط *</span>
                <input
                  required
                  dir="ltr"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="0550123456"
                  className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
                />
              </label>
              <label className="grid gap-1 text-xs">
                <span className="font-semibold">السعر المقترح</span>
                <input
                  value={priceNote}
                  onChange={(e) => setPriceNote(e.target.value)}
                  placeholder="مثال: 4,500 دج"
                  className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                />
              </label>
            </div>

            <label className="grid gap-1 text-xs">
              <span className="font-semibold">شرح الدورة ومحاورها *</span>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="اذكر الفئة المستهدفة، عدد الحصص، المحاور، وطريقة التقديم (مباشر / مسجل)..."
                className="rounded-xl border border-input bg-background p-3 text-xs leading-6 outline-none focus:border-primary"
              />
            </label>

            {error && (
              <p className="text-xs font-medium text-rose-500">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-xs font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? "جاري الإرسال..." : "إرسال طلب الدورة"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
