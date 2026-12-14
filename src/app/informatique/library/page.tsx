import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import { INFORMATIQUE_BOOKS } from "@/lib/informatique-content";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "مكتبة الإعلام الآلي | DocMath DZ",
  description:
    "مراجع وكتب دكتوراه الإعلام الآلي في الخوارزميات والذكاء الاصطناعي وقواعد البيانات والشبكات وأمن المعلومات.",
  alternates: { canonical: "https://docmathdz.dev/informatique/library" },
};

export default function InformatiqueLibraryPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10" dir="rtl">
      <CsNav current="/informatique/library" />
      <h1 className="text-2xl font-bold md:text-3xl">📚 مكتبة الإعلام الآلي</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        مكتبة مستقلة خاصة بكتب ومراجع دكتوراه الإعلام الآلي فقط — منفصلة تمامًا
        عن مكتبة الرياضيات.
      </p>

      {INFORMATIQUE_BOOKS.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-8 text-center">
          <p className="text-base font-semibold">
            مكتبة الإعلام الآلي قيد التجهيز
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            ستُضاف هنا الكتب المرجعية الأساسية لتحضير مسابقات دكتوراه الإعلام
            الآلي حسب كل تخصص.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {INFORMATIQUE_BOOKS.map((book) => (
            <article key={book.id} className="rounded-2xl border bg-card p-5">
              <div className="text-xs font-medium text-primary">
                {book.specialty}
              </div>
              <h2 className="mt-1 font-bold">{book.title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {book.author}
              </p>
              {book.summary && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {book.summary}
                </p>
              )}
              <a
                href={book.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
              >
                فتح / تحميل المرجع ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
