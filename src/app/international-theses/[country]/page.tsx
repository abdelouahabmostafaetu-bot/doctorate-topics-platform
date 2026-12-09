import Link from "next/link";
import { notFound } from "next/navigation";
import type { Filter } from "mongodb";
import { internationalCol } from "@/lib/international-theses/db";
import { countryName, type InternationalThesis } from "@/lib/international-theses/normalize";
import { BRANCHES, norm } from "@/lib/theses/normalize";

export const dynamic = "force-dynamic";
export const metadata = { title: "مذكرات الرياضيات حسب الدولة", description: "مذكرات الليسانس والبكالوريوس والماستر في الرياضيات من المستودعات الدولية." };
type SP = Record<string, string | string[] | undefined>;
const one = (sp: SP, key: string) => typeof sp[key] === "string" ? sp[key] as string : "";
const selectCls = "max-w-[42vw] cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[220px]";
const smallCls = "w-24 cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-[11px] text-foreground transition focus:border-primary focus:outline-none";
export default async function CountryPage({ params, searchParams }: { params: Promise<{ country: string }>; searchParams: Promise<SP> }) {
  const country = (await params).country.toUpperCase();
  if (!/^[A-Z]{2}$/.test(country) || country === "DZ") notFound();
  const sp = await searchParams;
  const q = one(sp, "q").trim().slice(0, 120), university = one(sp, "university").slice(0, 500);
  const branch = one(sp, "branch"), year = one(sp, "year"), degree = one(sp, "degree"), pdf = one(sp, "pdf") === "1";
  const pageRaw = one(sp, "page");
  const page = /^\d{1,4}$/.test(pageRaw) ? Math.max(1, Math.min(1000, Number(pageRaw))) : 1;
  const filter: Filter<InternationalThesis> = { visible: true, country };
  if (degree === "master") filter.degree = "master";
  if (degree === "doctorate") filter.degree = "doctorate";
  if (degree === "bachelor") filter.$or = [{ degree: "bachelor" }, { degree: { $exists: false } }];
  if (university) filter.university = university;
  if (BRANCHES.some(b => b.key === branch) || branch === "other") filter.branch = branch;
  if (/^\d{4}$/.test(year)) filter.year = Number(year);
  if (pdf) filter.pdfUrl = { $gt: "" };
  const terms = norm(q).split(" ").filter(t => t.length > 1).slice(0, 6);
  if (terms.length) filter.$and = terms.map(t => ({ st: { $regex: t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") } }));
  let rows: InternationalThesis[] = [], years: { _id: number }[] = [], universities: { _id: string }[] = [], total = 0, failed = false;
  try {
    const col = await internationalCol();
    [rows, total, years, universities] = await Promise.all([
      col.find(filter).sort({ year: -1, _id: 1 }).skip((page - 1) * 20).limit(20).toArray(),
      col.countDocuments(filter),
      col.aggregate<{ _id: number }>([{ $match: { visible: true, country, year: { $ne: null } } }, { $group: { _id: "$year" } }, { $sort: { _id: -1 } }]).toArray(),
      col.aggregate<{ _id: string }>([{ $match: { visible: true, country, university: { $ne: null } } }, { $group: { _id: "$university" } }, { $sort: { _id: 1 } }, { $limit: 500 }]).toArray(),
    ]);
  } catch { failed = true; }
  const pageUrl = (p: number) => { const query = new URLSearchParams(); for (const [k, v] of Object.entries({ q, university, branch, year, degree, pdf: pdf ? "1" : "", page: String(p) })) if (v) query.set(k, v); return `?${query}`; };
  const pages = Math.ceil(total / 20);
  const hasFilter = Boolean(q || university || branch || year || degree || pdf);
  const degreeLabel = (d?: string) => d === "master" ? "ماستر" : d === "doctorate" ? "دكتوراه" : d === "unspecified" ? "مذكرة / أطروحة" : "ليسانس / بكالوريوس";
  return <div dir="rtl" className="mx-auto max-w-3xl px-4 py-8">
    <Link href="/international-theses" className="block text-[11px] text-muted-foreground underline-offset-2 transition hover:text-primary hover:underline">→ كل الدول</Link>
    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
      <h1 className="flex items-center gap-2 text-base font-bold">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://flagcdn.com/w80/${country.toLowerCase()}.png`} alt="" width={20} height={20} className="h-5 w-5 rounded-full object-cover ring-1 ring-border" />
        مذكرات الرياضيات في {countryName(country)}
      </h1>
      <p className="text-[11px] text-muted-foreground">ليسانس · ماستر · دكتوراه</p>
    </div>
    <form method="get" action={`/international-theses/${country.toLowerCase()}`} className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <input name="q" type="search" defaultValue={q} aria-label="البحث في المذكرات" placeholder="عنوان، مؤلف، جامعة…" className="min-w-0 flex-1 border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary" />
      <button type="submit" className="rounded-full bg-primary px-4 py-1 text-[11px] font-medium text-primary-foreground transition hover:opacity-90">🔍 بحث</button>
      <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2">
        <select name="university" defaultValue={university} aria-label="الجامعة" className={selectCls}><option value="">🏛️ كل الجامعات</option>{universities.map(u => <option key={u._id} value={u._id}>{u._id}</option>)}</select>
        <select name="degree" defaultValue={degree} aria-label="المستوى" className={smallCls}><option value="">🎓 المستوى</option><option value="bachelor">ليسانس / بكالوريوس</option><option value="master">ماستر</option><option value="doctorate">دكتوراه</option></select>
        <select name="branch" defaultValue={branch} aria-label="التخصص التقريبي" className={selectCls}><option value="">🧭 كل الفروع</option>{BRANCHES.map(b => <option key={b.key} value={b.key}>{b.ar}</option>)}<option value="other">غير مصنّف</option></select>
        <select name="year" defaultValue={year} aria-label="السنة" className={smallCls}><option value="">📅 السنة</option>{years.map(y => <option key={y._id} value={y._id}>{y._id}</option>)}</select>
        <label className="flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground"><input type="checkbox" name="pdf" value="1" defaultChecked={pdf} className="h-3 w-3 cursor-pointer accent-primary" />⬇️ رابط PDF مباشر فقط</label>
        {hasFilter && <Link href={`/international-theses/${country.toLowerCase()}`} className="text-[11px] text-muted-foreground transition hover:text-destructive">✕ مسح</Link>}
      </div>
    </form>
    <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />
    {failed ? <p role="status" className="py-16 text-center text-sm text-muted-foreground">تعذّر تحميل النتائج حاليًا، يرجى المحاولة لاحقًا.</p> : <section aria-live="polite">
      {!rows.length ? <p className="py-16 text-center text-sm text-muted-foreground">لا توجد نتائج. جرّب كلمات أقل أو أزل بعض الفلاتر.</p> : <>
        <p className="mt-3 text-[11px] text-muted-foreground">عرض {((page - 1) * 20 + 1).toLocaleString("ar")}–{((page - 1) * 20 + rows.length).toLocaleString("ar")} من {total.toLocaleString("ar")}</p>
        <div className="mt-1 divide-y">{rows.map(r => <div key={r._id} className="group flex items-start gap-3 py-3">
          <span className="w-11 shrink-0 pt-0.5 text-center text-xs font-bold text-primary">{r.year || "—"}</span>
          <div className="min-w-0 flex-1">
            <a dir="auto" href={r.pdfUrl || r.sourceUrl} target="_blank" rel="noopener noreferrer" className="block text-sm font-medium leading-relaxed transition group-hover:text-primary">{r.title}</a>
            <p dir="auto" className="mt-0.5 text-[11px] text-muted-foreground">{[degreeLabel(r.degree), r.branch !== "other" ? r.branchAr : null, r.university].filter(Boolean).join(" · ")}</p>
            {r.authors.length > 0 && <p dir="auto" className="mt-0.5 truncate text-[11px] text-muted-foreground/70">{r.authors.join(" · ")}</p>}
            {r.countryBasis === "repository" && <p className="mt-0.5 text-[10px] text-muted-foreground">الدولة حسب المستودع، وليس بالضرورة الجامعة.</p>}
            {r.countryBasis === "aggregator" && <p className="mt-0.5 text-[10px] text-muted-foreground">الدولة حسب جهة تجميع البيانات، وليس بالضرورة الجامعة.</p>}
          </div>
          {r.pdfUrl && <a href={r.pdfUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 pt-0.5 text-[11px] text-primary transition hover:opacity-70" aria-label={`فتح ملف PDF: ${r.title}`}>⬇️ PDF</a>}
        </div>)}</div>
      </>}
      {pages > 1 && <nav aria-label="صفحات النتائج" className="mt-6 flex items-center justify-center gap-3 text-xs">{page > 1 && <Link href={pageUrl(page - 1)} className="rounded-full border px-3 py-1 transition hover:border-primary hover:text-primary">→ السابق</Link>}<span className="text-muted-foreground">صفحة {page} من {pages}</span>{page < pages && page < 1000 && <Link href={pageUrl(page + 1)} className="rounded-full border px-3 py-1 transition hover:border-primary hover:text-primary">التالي ←</Link>}</nav>}
    </section>}
    <footer className="mt-10 border-t border-border pt-5 text-center text-[11px] leading-relaxed text-muted-foreground">البيانات الوصفية من <a href="https://graph.openaire.eu/" target="_blank" rel="noreferrer" className="text-primary underline">OpenAIRE Graph</a> و<a href="https://openalex.org/" target="_blank" rel="noreferrer" className="text-primary underline">OpenAlex</a> و<a href="https://dumas.ccsd.cnrs.fr/" target="_blank" rel="noreferrer" className="text-primary underline">HAL/DUMAS</a> ومستودعات جامعية دولية. عند عدم توفر رابط PDF مباشر، يفتح العنوان صفحة العمل في المصدر. الملفات تخضع لشروط أصحابها.</footer>
  </div>;
}
