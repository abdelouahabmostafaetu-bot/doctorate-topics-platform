import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import { INFORMATIQUE_NEWS } from "@/lib/informatique-content";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "إعلانات مسابقات دكتوراه الإعلام الآلي في الجزائر | DocMath DZ",
  description:
    "آخر إعلانات افتتاح مسابقات دكتوراه الإعلام الآلي والتسجيلات والنتائج من الجامعات الجزائرية فقط.",
  alternates: { canonical: "https://docmathdz.dev/informatique/news" },
};

export default function InformatiqueNewsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10" dir="rtl">
      <CsNav current="/informatique/news" />
      <h1 className="text-2xl font-bold md:text-3xl">
        📢 إعلانات مسابقات دكتوراه الإعلام الآلي
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        صفحة مخصّصة لإعلانات ومواعيد مسابقات الدكتوراه في الإعلام الآلي بالجزائر
        فقط — منفصلة تمامًا عن إعلانات الرياضيات.
      </p>

      {INFORMATIQUE_NEWS.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-8 text-center">
          <p className="text-base font-semibold">
            لا توجد إعلانات مسجّلة لقسم الإعلام الآلي بعد
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            ستظهر هنا إعلانات افتتاح دكتوراه الإعلام الآلي، التخصصات المفتوحة،
            وآجال التسجيل بمجرد إضافتها أو ربط مصادرها الرسمية.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {INFORMATIQUE_NEWS.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border bg-card p-5 transition hover:border-primary/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>🏛️ {item.university}</span>
                {(item.deadline || item.registrationEnd) && (
                  <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 font-semibold text-red-600 dark:text-red-400">
                    آخر أجل: {item.deadline || item.registrationEnd}
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-base font-bold">{item.title}</h2>
              {item.summary && (
                <p className="mt-1.5 text-sm leading-7 text-muted-foreground">
                  {item.summary}
                </p>
              )}
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
              >
                المصدر الرسمي ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
