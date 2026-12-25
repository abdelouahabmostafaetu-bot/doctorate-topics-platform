"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { BRANCHES } from "@/lib/theses/normalize";

export type FilterOption = {
  value: string;
  label: string;
  count?: number;
};

export type InternationalFilterValues = {
  q: string;
  country?: string;
  university: string;
  degree?: string;
  branch: string;
  year: string;
  sort: string;
  pdf: boolean;
};

// نفس أسلوب صفحات /theses و /search و /world/[country] بالضبط:
// حقول وقوائم بخط سفلي بدون صناديق، وكتابة صغيرة متناسقة.
const selectCls =
  "max-w-[42vw] cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none disabled:opacity-50 sm:max-w-[200px]";
const smallCls =
  "w-24 cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-[11px] text-foreground transition focus:border-primary focus:outline-none disabled:opacity-50";

export function InternationalThesesFilters({
  basePath,
  initialValues,
  countries,
  universities,
  years,
  showCountry = false,
  showDegree = false,
}: {
  basePath: string;
  initialValues: InternationalFilterValues;
  countries?: FilterOption[];
  universities: FilterOption[];
  years: FilterOption[];
  showCountry?: boolean;
  showDegree?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(initialValues.q);

  // مزامنة حقل البحث عند تغيّر الرابط (مثلاً عند الضغط على مسح أو الرجوع بالمتصفح)
  useEffect(() => {
    setQ(initialValues.q);
  }, [initialValues.q]);

  const hasAnyFilter = Boolean(
    initialValues.q ||
      (showCountry && initialValues.country) ||
      initialValues.university ||
      (showDegree && initialValues.degree) ||
      initialValues.branch ||
      initialValues.year ||
      (initialValues.sort && initialValues.sort !== "year_desc") ||
      initialValues.pdf,
  );

  function navigateWith(patch: Partial<InternationalFilterValues>) {
    const next: InternationalFilterValues = {
      ...initialValues,
      q,
      ...patch,
    };
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (showCountry && next.country) params.set("country", next.country);
    if (next.university) params.set("university", next.university);
    if (showDegree && next.degree) params.set("degree", next.degree);
    if (next.branch) params.set("branch", next.branch);
    if (next.year) params.set("year", next.year);
    if (next.sort && next.sort !== "year_desc") params.set("sort", next.sort);
    if (next.pdf) params.set("pdf", "1");

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${basePath}?${qs}` : basePath);
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    navigateWith({ q });
  }

  function handleReset() {
    setQ("");
    startTransition(() => {
      router.push(basePath);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2"
      aria-busy={isPending}
    >
      <input
        name="q"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="البحث في المذكرات"
        placeholder={
          showCountry
            ? "عنوان، مؤلف، جامعة، دولة…"
            : "عنوان، مؤلف، جامعة…"
        }
        className="min-w-0 flex-1 border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
      />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-primary px-4 py-1 text-[11px] font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? "جارٍ البحث…" : "🔍 بحث"}
      </button>

      <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2">
        {showCountry && countries && (
          <select
            name="country"
            value={initialValues.country ?? ""}
            disabled={isPending}
            aria-label="الدولة"
            onChange={(e) =>
              navigateWith({
                country: e.target.value,
                // عند تغيير الدولة نصفّر الجامعة حتى لا تبقى جامعة من دولة سابقة
                university: "",
              })
            }
            className={selectCls}
          >
            <option value="">🌍 كل الدول</option>
            {countries.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
                {typeof c.count === "number" ? ` (${c.count})` : ""}
              </option>
            ))}
          </select>
        )}

        <select
          name="university"
          value={initialValues.university}
          disabled={isPending}
          aria-label="الجامعة"
          onChange={(e) => navigateWith({ university: e.target.value })}
          className={selectCls}
        >
          <option value="">🏛️ كل الجامعات</option>
          {universities.map((u) => (
            <option key={u.value} value={u.value}>
              {u.label}
              {typeof u.count === "number" ? ` (${u.count})` : ""}
            </option>
          ))}
        </select>

        {showDegree && (
          <select
            name="degree"
            value={initialValues.degree ?? ""}
            disabled={isPending}
            aria-label="المستوى"
            onChange={(e) => navigateWith({ degree: e.target.value })}
            className={smallCls}
          >
            <option value="">🎓 المستوى</option>
            <option value="master">ماستر</option>
            <option value="bachelor">ليسانس / بكالوريوس</option>
            <option value="doctorate">دكتوراه</option>
          </select>
        )}

        <select
          name="branch"
          value={initialValues.branch}
          disabled={isPending}
          aria-label="الفرع"
          onChange={(e) => navigateWith({ branch: e.target.value })}
          className={selectCls}
        >
          <option value="">🧭 كل الفروع</option>
          {BRANCHES.map((b) => (
            <option key={b.key} value={b.key}>
              {b.ar}
            </option>
          ))}
          <option value="other">غير مصنّف</option>
        </select>

        <select
          name="year"
          value={initialValues.year}
          disabled={isPending}
          aria-label="السنة"
          onChange={(e) => navigateWith({ year: e.target.value })}
          className={smallCls}
        >
          <option value="">📅 السنة</option>
          {years.map((y) => (
            <option key={y.value} value={y.value}>
              {y.label}
              {typeof y.count === "number" ? ` (${y.count})` : ""}
            </option>
          ))}
        </select>

        <select
          name="sort"
          value={initialValues.sort || "year_desc"}
          disabled={isPending}
          aria-label="الترتيب"
          onChange={(e) => navigateWith({ sort: e.target.value })}
          className={smallCls}
        >
          <option value="year_desc">↕️ الأحدث</option>
          <option value="year_asc">↕️ الأقدم</option>
          <option value="title_asc">↕️ العنوان</option>
        </select>

        <label className="flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            name="pdf"
            value="1"
            checked={initialValues.pdf}
            disabled={isPending}
            onChange={(e) => navigateWith({ pdf: e.target.checked })}
            className="h-3 w-3 cursor-pointer accent-primary"
          />
          ⬇️ رابط PDF مباشر فقط
        </label>

        {hasAnyFilter && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleReset}
            className="text-[11px] text-muted-foreground transition hover:text-destructive disabled:opacity-50"
          >
            ✕ مسح
          </button>
        )}
      </div>
    </form>
  );
}
