import Link from "next/link";
import { notFound } from "next/navigation";
import type { Filter } from "mongodb";
import { internationalCol } from "@/lib/international-theses/db";
import { countryFlag, countryName, type InternationalThesis } from "@/lib/international-theses/normalize";
import { BRANCHES, norm } from "@/lib/theses/normalize";

export const dynamic = "force-dynamic";
export const metadata = { title: "مذكرات الرياضيات حسب الدولة", description: "مذكرات الليسانس والبكالوريوس والماستر في الرياضيات من المستودعات الدولية." };
type SP = Record<string, string | string[] | undefined>;
const one = (sp: SP, key: string) => typeof sp[key] === "string" ? sp[key] as string : "";
const input = "rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline focus:outline-2 focus:outline-primary";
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
  return <main dir="rtl" className="mx-auto max-w-4xl px-4 py-10">
    <Link href="/international-theses" className="text-sm text-primary hover:underline">← جميع الدول</Link>
    <header className="mt-5 border-b border-border pb-5"><h1 className="text-2xl font-bold"><span aria-hidden="true">{countryFlag(country)} </span>مذكرات الرياضيات في {countryName(country)}</h1><p className="mt-2 text-sm text-muted-foreground">ليسانس وبكالوريوس وماستر · بيانات المصدر قد تحتاج إلى تحقق</p></header>
    <form method="get" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="grid gap-1 text-xs">البحث<input name="q" type="search" defaultValue={q} placeholder="عنوان أو مؤلف" className={input} /></label>
      <label className="grid gap-1 text-xs">المستوى<select name="degree" defaultValue={degree} className={input}><option value="">كل المستويات</option><option value="bachelor">ليسانس / بكالوريوس</option><option value="master">ماستر</option></select></label>
      <label className="grid gap-1 text-xs">السنة<select name="year" defaultValue={year} className={input}><option value="">كل السنوات</option>{years.map(y => <option key={y._id} value={y._id}>{y._id}</option>)}</select></label>
      <label className="grid gap-1 text-xs">الجامعة<select name="university" defaultValue={university} className={input}><option value="">كل الجامعات</option>{universities.map(u => <option key={u._id} value={u._id}>{u._id}</option>)}</select></label>
      <label className="grid gap-1 text-xs">التخصص التقريبي<select name="branch" defaultValue={branch} className={input}><option value="">كل التخصصات</option>{BRANCHES.map(b => <option key={b.key} value={b.key}>{b.ar}</option>)}<option value="other">غير مصنّف</option></select></label>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="pdf" value="1" defaultChecked={pdf} /> روابط PDF مباشرة معلنة فقط</label>
      <div className="flex gap-3 sm:col-span-2"><button className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground" type="submit">تطبيق الفلاتر</button><Link className="rounded-full border border-border px-5 py-2 text-sm" href={`/international-theses/${country.toLowerCase()}`}>مسح</Link></div>
    </form>
    {failed ? <p role="status" className="mt-8">تعذّر تحميل النتائج حاليًا، يرجى المحاولة لاحقًا.</p> : <section aria-live="polite" className="mt-8">
      <h2 className="border-b border-border pb-3 text-sm font-semibold">{total.toLocaleString("ar")} نتيجة</h2>
      {!rows.length ? <p className="py-8 text-sm text-muted-foreground">لا توجد نتائج مطابقة لهذه الفلاتر.</p> : <ul>{rows.map(r => <li key={r._id} className="border-b border-border py-5">
        <h3 dir="auto" className="text-base font-semibold leading-7">{r.title}</h3>
        <p dir="auto" className="mt-2 text-sm leading-6 text-muted-foreground">{[r.authors.join("، "), r.university, r.year, r.degree === "master" ? "ماستر" : "ليسانس / بكالوريوس", r.branchAr].filter(Boolean).join(" · ")}</p>
        {r.countryBasis === "repository" && <p className="mt-1 text-xs text-muted-foreground">الدولة حسب المستودع، وليس بالضرورة الجامعة.</p>}
        <div className="mt-3 flex flex-wrap gap-3 text-sm"><a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">فتح المصدر الأصلي ↗</a>{r.pdfUrl && r.pdfUrl !== r.sourceUrl && <a href={r.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">رابط PDF المعلن ↗</a>}</div>
      </li>)}</ul>}
      {pages > 1 && <nav aria-label="صفحات النتائج" className="mt-6 flex items-center gap-4 text-sm">{page > 1 && <Link href={pageUrl(page - 1)} className="text-primary underline">السابق</Link>}<span>صفحة {page} من {pages}</span>{page < pages && page < 1000 && <Link href={pageUrl(page + 1)} className="text-primary underline">التالي</Link>}</nav>}
    </section>}
    <footer className="mt-10 border-t border-border pt-5 text-xs leading-6 text-muted-foreground">البيانات الوصفية من <a href="https://graph.openaire.eu/" target="_blank" rel="noreferrer" className="text-primary underline">OpenAIRE Graph</a>، والملفات لدى مصادرها الأصلية وقد تتطلب إجراءات أو صلاحيات من المصدر.</footer>
  </main>;
}
