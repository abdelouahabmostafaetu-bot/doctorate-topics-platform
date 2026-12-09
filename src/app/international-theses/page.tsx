import Link from "next/link";
import { internationalCol } from "@/lib/international-theses/db";
import { countryName } from "@/lib/international-theses/normalize";

export const dynamic = "force-dynamic";
export const metadata = { title: "مذكرات تخرج الرياضيات حول العالم", description: "تصفّح مذكرات الليسانس والبكالوريوس والماستر في الرياضيات حسب الدولة والجامعة والسنة." };

export default async function InternationalTheses() {
  let countries: { _id: string; count: number }[] = [];
  let failed = false;
  try {
    const col = await internationalCol();
    countries = await col.aggregate<{ _id: string; count: number }>([
      { $match: { visible: true, country: { $regex: "^[A-Z]{2}$", $ne: "DZ" } } }, { $group: { _id: "$country", count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } },
    ]).toArray();
  } catch { failed = true; }
  const totalTheses = countries.reduce((sum, c) => sum + c.count, 0);
  return <div dir="rtl" className="mx-auto max-w-xl px-4 py-8">
    <header className="flex flex-wrap items-baseline justify-between gap-3">
      <h1 className="text-base font-bold">🌍 مذكرات تخرّج حول العالم</h1>
      <p className="text-[11px] text-muted-foreground">{countries.length > 0 ? `${countries.length.toLocaleString("ar")} دولة · ${totalTheses.toLocaleString("ar")} مذكرة` : "اختر الدولة ثم تصفّح المذكرات"}</p>
    </header>
    <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">ليسانس وبكالوريوس وماستر ودكتوراه في الرياضيات من أكثر من 100 مستودع وجامعة دولية · التصنيف بحسب بيانات المصدر.</p>
    <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />
    {failed ? <p role="status" className="py-12 text-center text-sm text-muted-foreground">تعذّر تحميل الفهرس حاليًا، يرجى المحاولة لاحقًا.</p> : countries.length === 0 ? <p role="status" className="py-12 text-center text-sm text-muted-foreground">لا توجد مذكرات متاحة بعد. ستظهر الدول بعد جمع البيانات.</p> : <div className="mt-2 divide-y">
      {countries.map(c => <Link key={c._id} href={`/international-theses/${c._id.toLowerCase()}`} className="group flex min-h-14 items-center gap-3 py-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://flagcdn.com/w80/${c._id.toLowerCase()}.png`} alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-border" />
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium transition group-hover:text-primary">{countryName(c._id)}</span><span className="mt-0.5 block text-[11px] text-muted-foreground">{c.count.toLocaleString("ar")} مذكرة</span></span>
        <span aria-hidden="true" className="shrink-0 text-xs text-muted-foreground transition group-hover:-translate-x-0.5 group-hover:text-primary">←</span>
      </Link>)}
    </div>}
    <footer className="mt-10 border-t border-border pt-5 text-center text-[11px] leading-relaxed text-muted-foreground">البيانات الوصفية من <a className="text-primary underline" href="https://graph.openaire.eu/" target="_blank" rel="noreferrer">OpenAIRE Graph</a> و<a className="text-primary underline" href="https://openalex.org/" target="_blank" rel="noreferrer">OpenAlex</a> و<a className="text-primary underline" href="https://dumas.ccsd.cnrs.fr/" target="_blank" rel="noreferrer">HAL/DUMAS</a> ومستودعات جامعية دولية مفتوحة (OAI-PMH). الملفات تبقى لدى مصادرها الأصلية وتخضع لشروطها.</footer>
  </div>;
}
