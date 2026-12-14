import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import { INFORMATIQUE_OPPORTUNITIES } from "@/lib/informatique-content";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "فرص ومنح الدكتوراه في الإعلام الآلي | DocMath DZ",
  description:
    "فرص ومنح الدكتوراه في الإعلام الآلي والذكاء الاصطناعي حول العالم — منفصلة تمامًا عن فرص الرياضيات.",
  alternates: { canonical: "https://docmathdz.dev/informatique/opportunities" },
};

export default function InformatiqueOpportunitiesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10" dir="rtl">
      <CsNav current="/informatique/opportunities" />
      <h1 className="text-2xl font-bold md:text-3xl">
        🎓 فرص الدكتوراه والمنح في الإعلام الآلي
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        منح ومشاريع الدكتوراه المموّلة في الإعلام الآلي والذكاء الاصطناعي وعلوم
        الحاسوب فقط — منفصلة تمامًا عن فرص الرياضيات.
      </p>

      {INFORMATIQUE_OPPORTUNITIES.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-8 text-center">
          <p className="text-base font-semibold">
            لا توجد فرص دكتوراه مضافة لقسم الإعلام الآلي بعد
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            ستظهر هنا فرص الدكتوراه والمنح الدولية الخاصة بالإعلام الآلي والذكاء
            الاصطناعي فور تفعيل مصادرها.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {INFORMATIQUE_OPPORTUNITIES.map((opp) => (
            <article key={opp.id} className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  🏛️ {opp.institution} · 🌍 {opp.country}
                </span>
                {opp.deadline && (
                  <span className="font-semibold text-primary">
                    آخر أجل: {opp.deadline}
                  </span>
                )}
              </div>
              <h2 className="mt-2 font-bold">{opp.title}</h2>
              {opp.summary && (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {opp.summary}
                </p>
              )}
              <a
                href={opp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
              >
                صفحة التقديم ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
