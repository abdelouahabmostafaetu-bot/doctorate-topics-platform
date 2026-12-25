import Link from "next/link";
import type { Metadata } from "next";
import { internationalCol } from "@/lib/international-theses/db";
import { countryName } from "@/lib/international-theses/normalize";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "قارئ مذكرة الماستر — DocMath DZ", robots: { index: false } };
export default async function ReadPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const id = (Array.isArray(sp.id) ? sp.id[0] : sp.id) || "";
  const col = await internationalCol().catch(() => null);
  const doc = col && id ? await col.findOne({ _id: id, visible: true, degree: "master" }).catch(() => null) : null;
  if (!doc) return <main className="mx-auto max-w-3xl px-4 py-16 text-center"><p className="text-sm text-muted-foreground">المذكرة غير موجودة.</p><Link href="/international-theses" className="mt-4 inline-block text-primary">← عودة إلى مذكرات الماستر حول العالم</Link></main>;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/international-theses" className="text-xs text-muted-foreground transition hover:text-primary">← مذكرات ماستر الرياضيات حول العالم</Link>
      <h1 dir="auto" className="mt-3 text-xl font-bold leading-relaxed">{doc.title}</h1>
      <p className="mt-1 text-xs text-muted-foreground">{countryName(doc.country)}{doc.university ? ` · ${doc.university}` : ""}{doc.year ? ` · ${doc.year}` : ""}{doc.branchAr ? ` · ${doc.branchAr}` : ""}</p>
      {doc.authors.length > 0 && <p dir="auto" className="mt-1 text-xs text-muted-foreground/70">{doc.authors.join(" · ")}</p>}
      {doc.pdfUrl ? (
        <iframe title={doc.title} src={`/api/international-theses/pdf?id=${encodeURIComponent(doc._id)}`} className="mt-5 h-[80vh] w-full rounded-xl border border-border bg-white" />
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">لا يوجد ملف PDF مباشر لهذه المذكرة، افتح المصدر الرسمي.</p>
      )}
      <p className="mt-4 flex gap-4 text-xs">
        <a href={doc.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:opacity-70">🔗 المصدر الرسمي</a>
        {doc.pdfUrl && <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">⬇️ PDF الأصلي</a>}
      </p>
    </main>
  );
}
