import Link from "next/link";
import type { Metadata } from "next";
import {
  INFORMATIQUE_SPECIALTIES,
  INFORMATIQUE_TOPICS,
  INFORMATIQUE_UNIVERSITIES,
} from "@/lib/static-informatique-topics";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 30;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "المواضيع — منصة مواضيع دكتوراه الإعلام الآلي",
  description:
    "تصفح مواضيع مسابقات دكتوراه الإعلام الآلي في الجزائر مع التصفية حسب الجامعة والسنة والتخصص والحلول، بقارئ PDF رسمي.",
  alternates: { canonical: "https://docmathdz.dev/informatique/topics" },
};

type SearchParams = {
  university?: string;
  specialty?: string;
  year?: string;
  solutions?: string;
  type?: string;
  q?: string;
  page?: string;
};

const selectClass =
  "max-w-[42vw] cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[220px]";
const yearClass =
  "w-24 cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-[11px] text-foreground transition focus:border-primary focus:outline-none";

export default async function InformatiqueTopicsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const years = Array.from(
    new Set(INFORMATIQUE_TOPICS.map((t) => t.year)),
  ).sort((a, b) => b - a);

  const selectedUniversity =
    INFORMATIQUE_UNIVERSITIES.find((u) => u.name === sp.university) ?? null;
  const selectedSpecialty =
    INFORMATIQUE_SPECIALTIES.find((s) => s.slug === sp.specialty) ?? null;
  const requestedYear = /^\d{4}$/.test(sp.year ?? "") ? Number(sp.year) : null;
  const selectedYear =
    requestedYear && years.includes(requestedYear) ? requestedYear : null;
  const onlySolutions = sp.solutions === "1";
  const selectedType = sp.type === "general" || sp.type === "specialty" ? sp.type : null;
  const query = (sp.q ?? "").trim().toLowerCase();
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const filtered = INFORMATIQUE_TOPICS.filter((topic) => {
    if (selectedUniversity && topic.university !== selectedUniversity.name) {
      return false;
    }
    if (selectedSpecialty && topic.specialty !== selectedSpecialty.slug) {
      return false;
    }
    if (selectedYear && topic.year !== selectedYear) {
      return false;
    }
    if (selectedType && topic.examType !== selectedType) return false;
    if (query && !`${topic.title} ${topic.university} ${topic.module} ${topic.specialtyAr}`.toLowerCase().includes(query)) return false;
    if (onlySolutions && !topic.hasSolution) {
      return false;
    }
    return true;
  }).sort((a, b) => b.year - a.year);

  const total = filtered.length;
  const start = (page - 1) * PAGE_SIZE;
  const topics = filtered.slice(start, start + PAGE_SIZE);
  const hasMore = start + PAGE_SIZE < total;

  const cleanParams = new URLSearchParams();
  if (selectedUniversity) cleanParams.set("university", selectedUniversity.name);
  if (selectedSpecialty) cleanParams.set("specialty", selectedSpecialty.slug);
  if (selectedYear) cleanParams.set("year", String(selectedYear));
  if (onlySolutions) cleanParams.set("solutions", "1");
  if (selectedType) cleanParams.set("type", selectedType);
  if (query) cleanParams.set("q", query);
  const hasAnyFilter = cleanParams.size > 0;
  const topicQs = hasAnyFilter ? `?${cleanParams.toString()}` : "";

  function pageLink(nextPage: number) {
    const query = new URLSearchParams(cleanParams);
    if (nextPage > 1) query.set("page", String(nextPage));
    const qs = query.toString();
    return qs ? `/informatique/topics?${qs}` : "/informatique/topics";
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
      <Link
        href="/informatique"
        className="block text-[11px] text-muted-foreground underline-offset-2 transition hover:text-primary hover:underline"
      >
        ← العودة إلى رئيسية دكتوراه الإعلام الآلي
      </Link>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-base font-bold">
          🇩🇿 مواضيع دكتوراه الإعلام الآلي في الجزائر
        </h1>
        <p className="text-[11px] text-muted-foreground">
          جامعات وتخصصات الإعلام الآلي فقط
        </p>
      </div>

      <form
        method="get"
        action="/informatique/topics"
        className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2"
      >
        <select
          name="university"
          defaultValue={selectedUniversity?.name ?? ""}
          className={selectClass}
          aria-label="الجامعات الجزائرية"
        >
          <option value="">🏛️ الجامعات الجزائرية</option>
          {INFORMATIQUE_UNIVERSITIES.map((item) => (
            <option key={item.name} value={item.name}>
              {item.nameAr}
            </option>
          ))}
        </select>
        <select
          name="specialty"
          defaultValue={selectedSpecialty?.slug ?? ""}
          className={selectClass}
          aria-label="التخصصات المتاحة في الإعلام الآلي"
        >
          <option value="">🧭 التخصصات المتاحة</option>
          {INFORMATIQUE_SPECIALTIES.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.nameAr}
            </option>
          ))}
        </select>
        <select
          name="year"
          defaultValue={selectedYear ? String(selectedYear) : ""}
          className={yearClass}
          aria-label="السنة"
        >
          <option value="">📅 السنة</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        <select
          name="solutions"
          defaultValue={onlySolutions ? "1" : ""}
          className={yearClass}
          aria-label="الحلول"
        >
          <option value="">✅ الحلول</option>
          <option value="1">مع الحل فقط</option>
        </select>
        <select name="type" defaultValue={selectedType ?? ""} className={yearClass} aria-label="نوع المسابقة">
          <option value="">📝 نوع المسابقة</option>
          <option value="general">مسابقة عامة (معامل 1)</option>
          <option value="specialty">مسابقة تخصص (معامل 3)</option>
        </select>
        <input name="q" defaultValue={query} placeholder="بحث…" className={yearClass} aria-label="بحث" />
        <button
          type="submit"
          className="rounded-full bg-primary px-4 py-1 text-[11px] font-medium text-primary-foreground transition hover:opacity-90"
        >
          🔍 بحث
        </button>
        {hasAnyFilter && (
          <Link
            href="/informatique/topics"
            className="text-[11px] text-muted-foreground transition hover:text-destructive"
          >
            ✕ مسح
          </Link>
        )}
      </form>

      <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />
      {topics.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {hasAnyFilter
            ? "لا توجد مواضيع مطابقة — أزل بعض الفلاتر"
            : "لا توجد مواضيع إعلام آلي منشورة بعد"}
        </p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="text-[11px] text-muted-foreground">
              عرض {start + 1}–{start + topics.length} من {total}
            </p>
          </div>
          <div className="mt-1 divide-y">
            {topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/informatique/topics/${topic.slug}${topicQs}`}
                className="group flex items-center gap-3 py-3"
              >
                <span className="w-11 shrink-0 text-center text-xs font-bold text-primary">
                  {topic.year}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium transition group-hover:text-primary">
                    {topic.universityAr}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                    {topic.specialtyAr} · {topic.module}
                    {topic.durationMinutes != null &&
                      ` · ${topic.durationMinutes} دقيقة`}
                    {topic.hasSolution && " · ✅ مع الحل"}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground transition group-hover:-translate-x-0.5 group-hover:text-primary">
                  ←
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-3 text-xs">
            {page > 1 && (
              <Link
                href={pageLink(page - 1)}
                className="rounded-full border px-3 py-1 transition hover:border-primary hover:text-primary"
              >
                → السابق
              </Link>
            )}
            <span className="text-muted-foreground">صفحة {page}</span>
            {hasMore && (
              <Link
                href={pageLink(page + 1)}
                className="rounded-full border px-3 py-1 transition hover:border-primary hover:text-primary"
              >
                التالي ←
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
