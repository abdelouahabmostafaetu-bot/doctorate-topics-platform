import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Filter } from "mongodb";
import { internationalCol } from "@/lib/international-theses/db";
import {
  countryName,
  type InternationalThesis,
} from "@/lib/international-theses/normalize";
import { BRANCHES, norm } from "@/lib/theses/normalize";
import { InternationalThesesFilters } from "../InternationalThesesFilters";
import {
  one,
  PAGE_SIZE,
  pageBtn,
  pageBtnActive,
  pageWindow,
  resolveSort,
  type SP,
} from "../helpers";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const code = (await params).country.toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === "DZ") {
    return { title: "مذكرات ماستر الرياضيات حسب الدولة" };
  }
  const name = countryName(code);
  return {
    title: `مذكرات الرياضيات في ${name} — DocMath DZ`,
    description: `تصفّح وابحث في مذكرات الماستر والليسانس في الرياضيات من جامعات ${name}.`,
  };
}

export default async function CountryThesesPage({
  params,
  searchParams,
}: {
  params: Promise<{ country: string }>;
  searchParams: Promise<SP>;
}) {
  const country = (await params).country.toUpperCase();
  if (!/^[A-Z]{2}$/.test(country) || country === "DZ") notFound();

  const sp = await searchParams;
  const q = one(sp, "q").trim().slice(0, 120);
  const university = one(sp, "university").slice(0, 500);
  const branch = one(sp, "branch");
  const year = one(sp, "year");
  const degree = one(sp, "degree");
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

  const filter: Filter<InternationalThesis> = { visible: true, country };
  if (degree === "master") filter.degree = "master";
  if (degree === "doctorate") filter.degree = "doctorate";
  if (degree === "bachelor") {
    filter.$or = [{ degree: "bachelor" }, { degree: { $exists: false } }];
  }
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

  let rows: InternationalThesis[] = [];
  let years: { _id: number; n: number }[] = [];
  let universities: { _id: string; n: number }[] = [];
  let total = 0;
  let failed = false;

  try {
    const col = await internationalCol();
    [rows, total, years, universities] = await Promise.all([
      col
        .find(filter)
        .sort(resolveSort(sortKey))
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .toArray(),
      col.countDocuments(filter),
      col
        .aggregate<{ _id: number; n: number }>([
          { $match: { visible: true, country, year: { $ne: null } } },
          { $group: { _id: "$year", n: { $sum: 1 } } },
          { $sort: { _id: -1 } },
        ])
        .toArray(),
      col
        .aggregate<{ _id: string; n: number }>([
          { $match: { visible: true, country, university: { $ne: null } } },
          { $group: { _id: "$university", n: { $sum: 1 } } },
          { $sort: { n: -1, _id: 1 } },
          { $limit: 500 },
        ])
        .toArray(),
    ]);
  } catch {
    failed = true;
  }

  const basePath = `/international-theses/${country.toLowerCase()}`;
  const pages = Math.max(1, Math.min(1000, Math.ceil(total / PAGE_SIZE)));
  const hasFilter = Boolean(
    q ||
      university ||
      branch ||
      year ||
      degree ||
      (sortKey && sortKey !== "year_desc") ||
      pdf,
  );

  const pageUrl = (nextPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (university) params.set("university", university);
    if (degree) params.set("degree", degree);
    if (branch) params.set("branch", branch);
    if (year) params.set("year", year);
    if (sortKey && sortKey !== "year_desc") params.set("sort", sortKey);
    if (pdf) params.set("pdf", "1");
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const degreeLabel = (d?: string) =>
    d === "master"
      ? "ماستر"
      : d === "doctorate"
        ? "دكتوراه"
        : d === "unspecified"
          ? "مذكرة / أطروحة"
          : "ليسانس / بكالوريوس";

  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/international-theses"
        className="block text-[11px] text-muted-foreground underline-offset-2 transition hover:text-primary hover:underline"
      >
        → كل مذكرات الماستر الدولية
      </Link>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="flex items-center gap-2 text-base font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://flagcdn.com/w80/${country.toLowerCase()}.png`}
            alt=""
            width={20}
            height={20}
            className="h-5 w-5 rounded-full object-cover ring-1 ring-border"
          />
          مذكرات الرياضيات في {countryName(country)}
        </h1>
        <p className="text-[11px] text-muted-foreground">
          {total.toLocaleString("ar")} مذكرة · ماستر · ليسانس · دكتوراه
        </p>
      </div>

      <InternationalThesesFilters
        basePath={basePath}
        showDegree
        initialValues={{
          q,
          university,
          degree,
          branch,
          year,
          sort: sortKey,
          pdf,
        }}
        universities={universities.map((u) => ({
          value: u._id,
          label: u._id,
          count: u.n,
        }))}
        years={years.map((y) => ({
          value: String(y._id),
          label: String(y._id),
          count: y.n,
        }))}
      />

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
          {!rows.length ? (
            <div className="py-16 text-center">
              <p className="text-sm text-muted-foreground">
                {total > 0 && page > 1
                  ? "تجاوز رقم الصفحة عدد النتائج المتاحة."
                  : "لا توجد نتائج. جرّب كلمات أقل أو أزل بعض الفلاتر."}
              </p>
              {total > 0 && page > 1 ? (
                <Link
                  href={pageUrl(1)}
                  className="mt-3 inline-block rounded-full border px-4 py-1 text-xs text-primary transition hover:border-primary"
                >
                  العودة إلى الصفحة الأولى
                </Link>
              ) : (
                hasFilter && (
                  <Link
                    href={basePath}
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
                      <p
                        dir="auto"
                        className="mt-0.5 text-[11px] text-muted-foreground"
                      >
                        {[
                          degreeLabel(r.degree),
                          r.branch !== "other" ? r.branchAr : null,
                          r.university,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      {r.authors.length > 0 && (
                        <p
                          dir="auto"
                          className="mt-0.5 truncate text-[11px] text-muted-foreground/70"
                        >
                          {r.authors.join(" · ")}
                        </p>
                      )}
                      {r.countryBasis === "repository" && (
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          الدولة حسب المستودع، وليس بالضرورة الجامعة.
                        </p>
                      )}
                      {r.countryBasis === "aggregator" && (
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          الدولة حسب جهة تجميع البيانات، وليس بالضرورة الجامعة.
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
          href="https://graph.openaire.eu/"
          target="_blank"
          rel="noreferrer"
          className="text-primary underline"
        >
          OpenAIRE Graph
        </a>{" "}
        و
        <a
          href="https://openalex.org/"
          target="_blank"
          rel="noreferrer"
          className="text-primary underline"
        >
          OpenAlex
        </a>{" "}
        و
        <a
          href="https://dumas.ccsd.cnrs.fr/"
          target="_blank"
          rel="noreferrer"
          className="text-primary underline"
        >
          HAL/DUMAS
        </a>{" "}
        ومستودعات جامعية دولية. عند عدم توفر رابط PDF مباشر، يفتح العنوان صفحة
        العمل في المصدر. الملفات تخضع لشروط أصحابها.
      </footer>
    </div>
  );
}
