import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import { INFORMATIQUE_CONTRIBUTORS } from "@/lib/informatique-content";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "مساهمو قسم الإعلام الآلي | DocMath DZ",
  description:
    "قائمة المساهمين في بناء أرشيف مواضيع دكتوراه الإعلام الآلي — منفصلة تمامًا عن مساهمي قسم الرياضيات.",
  alternates: { canonical: "https://docmathdz.dev/informatique/contributors" },
};

export default function InformatiqueContributorsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10" dir="rtl">
      <CsNav current="/informatique/contributors" />
      <h1 className="text-2xl font-bold md:text-3xl">
        🏆 مساهمو قسم الإعلام الآلي
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        لوحة شرف مستقلة للمساهمين في مواضيع وموارد دكتوراه الإعلام الآلي فقط.
      </p>

      {INFORMATIQUE_CONTRIBUTORS.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-8 text-center">
          <p className="text-base font-semibold">
            لا يوجد مساهمون في قسم الإعلام الآلي بعد
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            مع توسّع قسم الإعلام الآلي، ستظهر هنا قائمة المساهمين بمواضيع
            المسابقات والحلول النموذجية في الإعلام الآلي فقط.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {INFORMATIQUE_CONTRIBUTORS.map((c, idx) => (
            <div
              key={c.id}
              className="flex items-center gap-3 rounded-2xl border bg-card p-4"
            >
              <span className="text-lg">
                {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : "⭐"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{c.name}</p>
                <p className="text-xs text-muted-foreground">
                  {c.contributionsCount} مساهمة · ⭐ {c.points}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
