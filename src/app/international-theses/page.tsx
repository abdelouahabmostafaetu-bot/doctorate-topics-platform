import Link from "next/link";
import type { Metadata } from "next";
import type { Filter } from "mongodb";
import { internationalCol } from "@/lib/international-theses/db";
import {
  countryName,
  type InternationalThesis,
} from "@/lib/international-theses/normalize";
import { BRANCHES, norm } from "@/lib/theses/normalize";
import { InternationalThesesFilters } from "./InternationalThesesFilters";
import {
  one,
  PAGE_SIZE,
  pageBtn,
  pageBtnActive,
  pageWindow,
  resolveSort,
  type SP,
} from "./helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "https://docmathdz.dev/international-theses" },
  title: "مذكرات ماستر الرياضيات حول العالم — DocMath DZ",
  description:
    "تصفّح وابحث في مذكرات ماستر الرياضيات من الجامعات والمستودعات الدولية حسب الدولة والجامعة والفرع والسنة مع روابط PDF مباشرة.",
};

export default async function InternationalThesesPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const q = one(sp, "q").trim().slice(0, 120);
  const countryRaw = one(sp, "country").trim().toUpperCase();
  const country =
    /^[A-Z]{2}$/.test(countryRaw) && countryRaw !== "DZ" ? countryRaw : "";
  const university = one(sp, "university").slice(0, 500);
  const branch = one(sp, "branch");
  const year = one(sp, "year");
  const sortKey = ["year_desc", "year_asc", "title_asc"].includes(
    one(sp, "sort"),
  )
    ? one(sp, "sort")
    : "year_desc";
  const pdf = one(sp, "pdf") === "1";
  const pageRaw = one(sp, "page");
  const page = /^\d{1,4}$/.test(pageRaw)
    ? Math.max(1, Math.min(1000, Number(pageRaw)))
    : 1;

  // القاعدة الأساسية: مذكرات الماستر الدولية المنشورة في الرياضيات
  const baseMatch: Filter<InternationalThesis> = {
    visible: true,
    degree: "master",
    country: { $regex: "^[A-Z]{2}$", $ne: "DZ" },
  };

  const filter: Filter<InternationalThesis> = { ...baseMatch };
  if (country) filter.country = country;
  if (university) filter.university = university;
  if (BRANCHES.some((b) => b.key === branch) || branch === "other") {
    filter.branch = branch;
  }
  if (/^\d{4}$/.test(year)) filter.year = Number(year);
  if (pdf) filter.pdfUrl = { $gt: "" };

  const terms = norm(q)
    .split(" ")
    .filter((t) => t.length > 1)
    .slice(0, 6);
  if (terms.length) {
    filter.$and = terms.map((t) => ({
      st: { $regex: t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") },
    }));
  }

  // فلتر الجامعات والسنوات يتزامن مع الدولة المختارة عند تحديدها
  const facetScope: Filter<InternationalThesis> = country
    ? { visible: true, degree: "master", country }
    : baseMatch;

  let rows: InternationalThesis[] = [];
  let total = 0;
  let grandTotal = 0;
  let pdfTotal = 0;
  let countryFacet: { _id: string; n: number }[] = [];
  let uniFacet: { _id: string; n: number }[] = [];
  let yearFacet: { _id: number; n: number }[] = [];
  let failed = false;

  try {
    const col = await internationalCol();
    [rows, total, countryFacet, uniFacet, yearFacet, pdfTotal] =
      await Promise.all([
        col
          .find(filter)
          .sort(resolveSort(sortKey))
          .skip((page - 1) * PAGE_SIZE)
          .limit(PAGE_SIZE)
          .toArray(),
        col.countDocuments(filter),
        col
          .aggregate<{ _id: string; n: number }>([
            { $match: baseMatch },
            { $group: { _id: "$country", n: { $sum: 1 } } },
            { $sort: { n: -1, _id: 1 } },
          ])
          .toArray(),
        col
          .aggregate<{ _id: string; n: number }>([
            { $match: { ...facetScope, university: { $ne: null } } },
            { $group: { _id: "$university", n: { $sum: 1 } } },
            { $sort: { n: -1, _id: 1 } },
            { $limit: 300 },
          ])
          .toArray(),
        col
          .aggregate<{ _id: number; n: number }>([
            { $match: { ...facetScope, year: { $ne: null } } },
            { $group: { _id: "$year", n: { $sum: 1 } } },
            { $sort: { _id: -1 } },
            { $limit: 40 },
          ])
          .toArray(),
        col.countDocuments({ ...baseMatch, pdfUrl: { $gt: "" } }),
      ]);
    grandTotal = countryFacet.reduce((sum, c) => sum + c.n, 0);
  } catch {
    failed = true;
  }

  const pages = Math.max(1, Math.min(1000, Math.ceil(total / PAGE_SIZE)));
  const hasAnyFilter = Boolean(
    q ||
      country ||
      university ||
      branch ||
      year ||
      (sortKey && sortKey !== "year_desc") ||
      pdf,
  );

  const pageUrl = (nextPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (country) params.set("country", country);
    if (university) params.set("university", university);
    if (branch) params.set("branch", branch);
    if (year) params.set("year", year);
    if (sortKey && sortKey !== "year_desc") params.set("sort", sortKey);
    if (pdf) params.set("pdf", "1");
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/international-theses?${qs}` : "/international-theses";
  };

  const countryToggleUrl = (code: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (country !== code) params.set("country", code);
    if (branch) params.set("branch", branch);
    if (year) params.set("year", year);
    if (sortKey && sortKey !== "year_desc") params.set("sort", sortKey);
    if (pdf) params.set("pdf", "1");
    const qs = params.toString();
    return qs ? `/international-theses?${qs}` : "/international-theses";
  };

  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-4 py-8">
      {/* رأس مضغوط على سطر واحد — مطابق تمامًا لصفحتي /theses و /search */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-base font-bold">
          🌍 مذكرات ماستر الرياضيات حول العالم
        </h1>
        <p className="text-[11px] text-muted-foreground">
          {grandTotal > 0
            ? `${grandTotal.toLocaleString("ar")} مذكرة · ${countryFacet.length.toLocaleString("ar")} دولة · ${pdfTotal.toLocaleString("ar")} ملف PDF`
            : "مذكرات ماستر الرياضيات من المستودعات الدولية"}
        </p>
      </div>

      {/* بحث وفلاتر متزامنة بخط سفلي بدون صناديق */}
      <InternationalThesesFilters
        basePath="/international-theses"
        showCountry
        initialValues={{
          q,
          country,
          university,
          branch,
          year,
          sort: sortKey,
          pdf,
        }}
        countries={countryFacet.map((c) => ({
          value: c._id,
          label: countryName(c._id),
          count: c.n,
        }))}
        universities={uniFacet.map((u) => ({
          value: u._id,
          label: u._id,
          count: u.n,
        }))}
        years={yearFacet.map((y) => ({
          value: String(y._id),
          label: String(y._id),
          count: y.n,
        }))}
      />

      {/* تصفّح سريع حسب الدولة (قابل للطي — نفس نمط /world/[country]) */}
      {countryFacet.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer select-none text-[11px] text-muted-foreground transition hover:text-primary">
            🌍 تصفّح حسب الدولة ({countryFacet.length.toLocaleString("ar")} دولة)
          </summary>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {countryFacet.map((c) => {
              const active = country === c._id;
              return (
                <Link
                  key={c._id}
                  href={countryToggleUrl(c._id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition ${
                    active
                      ? "border-primary bg-primary font-semibold text-primary-foreground"
                      : "border-border text-foreground hover:border-primary hover:text-primary"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://flagcdn.com/w40/${c._id.toLowerCase()}.png`}
                    alt=""
                    width={14}
                    height={14}
                    className="h-3.5 w-3.5 rounded-full object-cover ring-1 ring-border"
                  />
                  <span>{countryName(c._id)}</span>
                  <span className={active ? "opacity-85" : "text-muted-foreground"}>
                    ({c.n})
                  </span>
                </Link>
              );
            })}
          </div>
        </details>
      )}

      <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />

      {failed ? (
        <p
          role="status"
          className="py-16 text-center text-sm text-muted-foreground"
        >
          تعذّر تحميل النتائج حاليًا، يرجى المحاولة لاحقًا.
        </p>
      ) : (
        <section aria-live="polite">
          {rows.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-muted-foreground">
                {total > 0 && page > 1
                  ? "تجاوز رقم الصفحة عدد النتائج المتاحة."
                  : "لا توجد نتائج مطابقة. جرّب كلمات أقل أو أزل بعض الفلاتر."}
              </p>
              {total > 0 && page > 1 ? (
                <Link
                  href={pageUrl(1)}
                  className="mt-3 inline-block rounded-full border px-4 py-1 text-xs text-primary transition hover:border-primary"
                >
                  العودة إلى الصفحة الأولى
                </Link>
              ) : (
                hasAnyFilter && (
                  <Link
                    href="/international-theses"
                    className="mt-3 inline-block rounded-full border px-4 py-1 text-xs text-primary transition hover:border-primary"
                  >
                    ✕ إعادة ضبط الفلاتر
                  </Link>
                )
              )}
            </div>
          ) : (
            <>
              <p className="mt-3 text-[11px] text-muted-foreground">
                عرض {((page - 1) * PAGE_SIZE + 1).toLocaleString("ar")}–
                {((page - 1) * PAGE_SIZE + rows.length).toLocaleString("ar")} من{" "}
                {total.toLocaleString("ar")}
              </p>

              {/* صفوف مضغوطة بفواصل رفيعة — مطابقة تمامًا لصفحة /theses */}
              <div className="mt-1 divide-y">
                {rows.map((r) => (
                  <div
                    key={r._id}
                    className="group flex items-start gap-3 py-3"
                  >
                    <span className="w-11 shrink-0 pt-0.5 text-center text-xs font-bold text-primary">
                      {r.year || "—"}
                    </span>

                    <div className="min-w-0 flex-1">
                      <a
                        dir="auto"
                        href={`/international-theses/read?id=${encodeURIComponent(r._id)}`}
                        rel="noopener noreferrer"
                        className="block break-words text-sm font-medium leading-relaxed transition group-hover:text-primary"
                      >
                        {r.title}
                      </a>

                      <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted-foreground">
                        <Link
                          href={`/international-theses/${r.country.toLowerCase()}`}
                          className="inline-flex shrink-0 items-center gap-1 transition hover:text-primary"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`https://flagcdn.com/w40/${r.country.toLowerCase()}.png`}
                            alt=""
                            width={13}
                            height={13}
                            className="h-3.5 w-3.5 rounded-full object-cover ring-1 ring-border"
                          />
                          <span>{countryName(r.country)}</span>
                        </Link>
                        {r.branch !== "other" && r.branchAr && (
                          <span>· {r.branchAr}</span>
                        )}
                        {r.university && (
                          <span dir="auto" className="max-w-full truncate">
                            · {r.university}
                          </span>
                        )}
                      </p>

                      {r.authors.length > 0 && (
                        <p
                          dir="auto"
                          className="mt-0.5 truncate text-[11px] text-muted-foreground/70"
                        >
                          {r.authors.join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2 pt-0.5 text-[11px]">
                      {r.pdfUrl && (
                        <a
                          href={`/international-theses/read?id=${encodeURIComponent(r._id)}`}
                          rel="noopener noreferrer"
                          className="text-primary transition hover:opacity-70"
                          title="فتح ملف PDF مباشر"
                          aria-label={`فتح ملف PDF: ${r.title}`}
                        >
                          ⬇️ PDF
                        </a>
                      )}
                      <a
                        href={r.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground transition hover:text-primary"
                        title="المصدر الأصلي"
                        aria-label={`المصدر الأصلي: ${r.title}`}
                      >
                        🔗
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* ترقيم الصفحات — مطابق تمامًا لصفحة /theses */}
              {pages > 1 && (
                <nav
                  aria-label="تصفّح الصفحات"
                  className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-xs"
                >
                  {page > 1 && (
                    <Link href={pageUrl(page - 1)} className={pageBtn}>
                      → السابق
                    </Link>
                  )}

                  {pageWindow(page, pages).map((p, i) =>
                    p === 0 ? (
                      <span
                        key={"gap-" + i}
                        className="px-1 text-muted-foreground"
                      >
                        …
                      </span>
                    ) : p === page ? (
                      <span
                        key={p}
                        aria-current="page"
                        className={pageBtnActive}
                      >
                        {p}
                      </span>
                    ) : (
                      <Link
                        key={p}
                        href={pageUrl(p)}
                        aria-label={"الصفحة " + p}
                        className={pageBtn}
                      >
                        {p}
                      </Link>
                    ),
                  )}

                  {page < pages && (
                    <Link href={pageUrl(page + 1)} className={pageBtn}>
                      التالي ←
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </section>
      )}

      <footer className="mt-10 border-t border-border pt-5 text-center text-[11px] leading-relaxed text-muted-foreground">
        البيانات الوصفية من{" "}
        <a
          className="text-primary underline"
          href="https://graph.openaire.eu/"
          target="_blank"
          rel="noreferrer"
        >
          OpenAIRE Graph
        </a>{" "}
        و
        <a
          className="text-primary underline"
          href="https://openalex.org/"
          target="_blank"
          rel="noreferrer"
        >
          OpenAlex
        </a>{" "}
        و
        <a
          className="text-primary underline"
          href="https://dumas.ccsd.cnrs.fr/"
          target="_blank"
          rel="noreferrer"
        >
          HAL/DUMAS
        </a>{" "}
        ومستودعات جامعية دولية مفتوحة (OAI-PMH). الملفات تبقى لدى مصادرها
        الأصلية وتخضع لشروطها.
      </footer>
    </div>
  );
}
