import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import { INFORMATIQUE_STORIES } from "@/lib/informatique-content";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "تجارب دكتوراه الإعلام الآلي | DocMath DZ",
  description:
    "تجارب وشهادات طلبة وباحثي دكتوراه الإعلام الآلي في الجزائر — منفصلة تمامًا عن تجارب قسم الرياضيات.",
  alternates: { canonical: "https://docmathdz.dev/informatique/stories" },
};

export default function InformatiqueStoriesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10" dir="rtl">
      <CsNav current="/informatique/stories" />
      <h1 className="text-2xl font-bold md:text-3xl">
        ✨ تجارب دكتوراه الإعلام الآلي
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        قصص تحضير ونجاح طلبة دكتوراه الإعلام الآلي في الجامعات الجزائرية فقط —
        منفصلة كليًا عن أرشيف تجارب الرياضيات.
      </p>

      {INFORMATIQUE_STORIES.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-8 text-center">
          <p className="text-base font-semibold">
            لا توجد تجارب منشورة في قسم الإعلام الآلي بعد
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            ستُعرض هنا تجارب الناجحين في مسابقات دكتوراه الإعلام الآلي (الذكاء
            الاصطناعي، الشبكات، قواعد البيانات، هندسة البرمجيات، أمن المعلومات...)
            فور إضافتها.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {INFORMATIQUE_STORIES.map((story) => (
            <article
              key={story.id}
              className="rounded-2xl border bg-card p-5"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground/80">
                  {story.name}
                </span>
                {story.university && <span>· {story.university}</span>}
                {story.year && <span>· {story.year}</span>}
              </div>
              <h2 className="mt-2 text-lg font-bold">{story.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {story.excerpt}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
