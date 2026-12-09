import Link from "next/link";
import { internationalCol } from "@/lib/international-theses/db";
import { countryFlag, countryName } from "@/lib/international-theses/normalize";

export const dynamic = "force-dynamic";
export const metadata = { title: "مذكرات تخرج الرياضيات حول العالم", description: "تصفّح مذكرات الليسانس والبكالوريوس والماستر في الرياضيات حسب الدولة والجامعة والسنة." };

export default async function InternationalTheses() {
  let countries: { _id: string; count: number }[] = [];
  let failed = false;
  try {
    const col = await internationalCol();
    countries = await col.aggregate<{ _id: string; count: number }>([
      { $match: { visible: true } }, { $group: { _id: "$country", count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } },
    ]).toArray();
  } catch { failed = true; }
  return <main dir="rtl" className="mx-auto max-w-5xl px-4 py-10">
    <Link href="/" className="text-sm text-primary hover:underline">الرئيسية</Link>
    <header className="mt-6 border-b border-border pb-6">
      <p className="text-sm font-medium text-primary">أرشيف الرياضيات الدولي</p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">مذكرات تخرج حول العالم</h1>
      <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">اكتشف مذكرات الليسانس والبكالوريوس والماستر في الرياضيات خارج الجزائر. اختر دولة لتصفّح المذكرات وتصفية النتائج حسب السنة والجامعة والتخصص.</p>
      <p className="mt-2 text-xs leading-6 text-muted-foreground">التصنيف مستند إلى بيانات المصدر وقد يحتاج إلى التحقق. لا تشمل الصفحة الدكتوراه عن قصد.</p>
    </header>
    {failed ? <p role="status" className="mt-8 rounded-xl border border-border p-5">تعذّر تحميل الفهرس حاليًا، يرجى المحاولة لاحقًا.</p> : countries.length === 0 ? <p role="status" className="mt-8 rounded-xl border border-border p-5">لا توجد مذكرات متاحة بعد. ستظهر الدول بعد تشغيل أول عملية جمع للبيانات.</p> : <>
      <h2 className="mt-8 text-lg font-semibold">اختر الدولة <span className="text-sm font-normal text-muted-foreground">· {countries.length} دولة</span></h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {countries.map(c => <Link key={c._id} href={`/international-theses/${c._id.toLowerCase()}`} className="group flex min-h-24 items-center gap-3 rounded-xl border border-border bg-card p-4 transition hover:border-primary/60 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <span aria-hidden="true" className="text-3xl">{countryFlag(c._id)}</span><span><span className="block font-semibold group-hover:text-primary">{countryName(c._id)}</span><span className="mt-1 block text-xs text-muted-foreground">{c.count.toLocaleString("ar")} مذكرة</span></span>
        </Link>)}
      </div>
    </>}
    <footer className="mt-10 border-t border-border pt-5 text-xs leading-6 text-muted-foreground">البيانات الوصفية من <a className="text-primary underline" href="https://graph.openaire.eu/" target="_blank" rel="noreferrer">OpenAIRE Graph</a>. الملفات وروابطها تبقى لدى مصادرها الأصلية وتخضع لشروطها؛ قد تختلف إمكانية الوصول إليها.</footer>
  </main>;
}
