import Link from "next/link";
import type { Metadata } from "next";
import { CsNewsTicker } from "@/components/informatique/cs-news-ticker";
import { INFORMATIQUE_TOPICS } from "@/lib/static-informatique-topics";
import {
  INFORMATIQUE_CONTRIBUTORS,
  INFORMATIQUE_STORIES,
} from "@/lib/informatique-content";

export const revalidate = 3600;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "الإعلام الآلي — مواضيع مسابقات الدكتوراه في الجزائر | DocMath DZ",
  description:
    "قسم الإعلام الآلي داخل DocMath DZ: مواضيع مسابقات دكتوراه الإعلام الآلي في الجزائر بقارئ PDF رسمي، مصنفة حسب الجامعة والسنة والتخصص، مع الحلول حيث توفرت.",
  alternates: { canonical: "https://docmathdz.dev/informatique" },
};

export default function InformatiqueHomePage() {
  const latestTopics = [...INFORMATIQUE_TOPICS]
    .sort((a, b) => b.year - a.year)
    .slice(0, 3);

  const [featuredStory, ...otherStories] = INFORMATIQUE_STORIES.slice(0, 3);
  const [first, ...rest] = INFORMATIQUE_CONTRIBUTORS.slice(0, 5);
  const totalCsContributions = INFORMATIQUE_CONTRIBUTORS.reduce(
    (sum, c) => sum + c.contributionsCount,
    0,
  );

  return (
    <>
      <CsNewsTicker />
      <div className="mx-auto max-w-5xl px-4 py-10">
        {/* العنوان الرئيسي لقسم الإعلام الآلي — منفصل كليًا عن محتوى الرياضيات */}
        <section className="text-center">
          <h1 className="text-3xl font-bold leading-relaxed md:text-4xl">
            <span className="text-foreground">أرشيف مواضيع</span>{" "}
            <span className="text-primary">دكتوراه الإعلام الآلي</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            أرشيف مواضيع مسابقات الالتحاق بالدكتوراه في الإعلام الآلي بالجزائر —
            ملفات PDF رسمية من مواقع الجامعات بقارئ مباشر، مع بحث وتصفية حسب
            الجامعة والسنة والتخصص
          </p>
          <div className="mt-6 grid grid-cols-6 items-stretch gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
            <Link
              href="/informatique/topics"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full bg-primary px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-primary-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/25"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-white/15 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
                🔍
              </span>
              تصفّح المواضيع
            </Link>
            <Link
              href="/informatique/universities"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-sky-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-sky-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-lg hover:shadow-sky-500/15 dark:bg-transparent dark:text-sky-400"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-sky-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
                🏛️
              </span>
              الجامعات
            </Link>
            <Link
              href="/informatique/topics?solutions=1"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-emerald-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-emerald-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/15 dark:bg-transparent dark:text-emerald-400"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-emerald-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
                ✅
              </span>
              مواضيع بالحل النموذجي
            </Link>
            <Link
              href="/informatique/library"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-violet-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-violet-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-lg hover:shadow-violet-500/15 dark:bg-transparent dark:text-violet-400"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-violet-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
                📚
              </span>
              مكتبة الإعلام الآلي
            </Link>
            <Link
              href="/informatique/lectures"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-cyan-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-cyan-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400 hover:shadow-lg hover:shadow-cyan-500/15 dark:bg-transparent dark:text-cyan-400"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-cyan-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
                📖
              </span>
              دروس ومحاضرات
            </Link>
            <Link
              href="/informatique/opportunities"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2 rounded-full border border-blue-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-blue-700 transition hover:border-blue-500 dark:bg-transparent dark:text-blue-300"
            >
              <span aria-hidden="true">🎓</span> فرص الدكتوراه والمنح
            </Link>
            <Link
              href="/informatique/news"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-rose-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-rose-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-lg hover:shadow-rose-500/15 dark:bg-transparent dark:text-rose-400"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-rose-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
                📢
              </span>
              إعلانات المسابقات
            </Link>
            <Link
              href="/informatique/stories"
              className="col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-amber-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-amber-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/15 dark:bg-transparent dark:text-amber-400"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-amber-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
                ✨
              </span>
              تجارب الدكتوراه
            </Link>
          </div>
        </section>

        {/* تجارب دكتوراه الإعلام الآلي فقط */}
        <section
          className="mt-12 border-y border-slate-200 py-7 dark:border-border sm:mt-16 sm:py-10"
          dir="rtl"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-current/60" />
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">
                  من الطريق إلى دكتوراه الإعلام الآلي
                </p>
              </div>
              <h2 className="mt-2 text-lg font-bold tracking-tight sm:text-xl">
                تجارب تستحق أن تُروى
              </h2>
            </div>
            <Link
              href="/informatique/stories"
              className="text-[11px] font-semibold text-primary transition hover:underline"
            >
              أرشيف تجارب الإعلام الآلي ←
            </Link>
          </div>

          {featuredStory ? (
            <>
              <article className="mt-6 border-r-2 border-primary/70 pr-4 sm:mt-8 sm:pr-6">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted-foreground">
                  <span className="font-semibold text-foreground/80">
                    تجربة مختارة
                  </span>
                  <span>·</span>
                  <span>{featuredStory.name || "باحث/ة في الإعلام الآلي"}</span>
                  {featuredStory.university && (
                    <span>· {featuredStory.university}</span>
                  )}
                  {featuredStory.year && <span>· {featuredStory.year}</span>}
                </div>
                <h3 className="mt-2 max-w-3xl text-base font-bold leading-7 sm:text-xl sm:leading-8">
                  {featuredStory.title}
                </h3>
                <p className="mt-2 max-w-3xl text-xs leading-6 text-muted-foreground sm:text-sm sm:leading-7">
                  {featuredStory.excerpt}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px]">
                  <Link
                    href="/informatique/stories"
                    className="font-semibold text-primary transition hover:underline"
                  >
                    اقرأ التجربة كاملة ←
                  </Link>
                  <span className="text-muted-foreground">
                    {featuredStory.viewCount} قراءة
                  </span>
                  <span className="text-muted-foreground">
                    {featuredStory.likesCount} إعجاب
                  </span>
                </div>
              </article>

              {otherStories.length > 0 && (
                <div className="mt-6 border-t border-slate-200 dark:border-border sm:mt-8">
                  {otherStories.map((story) => (
                    <Link
                      key={story.id}
                      href="/informatique/stories"
                      className="group flex items-center gap-3 border-b border-slate-200 py-3.5 transition hover:bg-muted/30 dark:border-border sm:gap-4 sm:py-4"
                    >
                      <span className="shrink-0 text-lg font-serif text-primary/60">
                        ✦
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-xs font-bold leading-6 transition group-hover:text-primary sm:text-sm">
                          {story.title}
                        </h3>
                        <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                          {story.name || "باحث/ة في الإعلام الآلي"}
                          {story.university ? ` · ${story.university}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold text-primary">
                        اقرأ ←
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              هذا القسم مخصّص لتجارب طلبة وباحثي دكتوراه الإعلام الآلي فقط.
              ستظهر هنا قصص التحضير والنجاح في تخصصات الإعلام الآلي فور إضافتها.
            </p>
          )}
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">أحدث المواضيع</h2>
            <Link
              href="/informatique/topics"
              className="text-sm text-primary underline-offset-2 hover:underline"
            >
              عرض كل المواضيع ←
            </Link>
          </div>
          {/* ثلاثة مواضيع إعلام آلي فقط — بدون صناديق، مع خط فاصل متدرج */}
          <div className="mt-2">
            {latestTopics.map((topic, i) => (
              <div key={topic.slug}>
                {i > 0 && (
                  <div
                    aria-hidden
                    className="h-px bg-gradient-to-l from-transparent via-primary/40 to-transparent"
                  />
                )}
                <Link
                  href={`/informatique/topics/${topic.slug}`}
                  className="group block py-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold transition group-hover:text-primary">
                      {topic.module}
                    </h3>
                    {topic.hasSolution && (
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        ✅ مع الحل
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    🏛️ {topic.universityAr} · 🎓 {topic.specialtyAr} · 📅{" "}
                    {topic.year}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold">
              🏆 أفضل المساهمين في الإعلام الآلي
            </h2>
            <Link
              href="/informatique/contributors"
              className="text-sm text-primary underline-offset-2 hover:underline"
            >
              عرض اللوحة كاملة ←
            </Link>
          </div>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            قسم الإعلام الآلي يكبر بمساهمات طلبته وباحثيه. عدد المساهمات
            المقبولة حتى الآن: <strong>{totalCsContributions}</strong>.
          </p>
          {first ? (
            <div className="mt-5 flex flex-col items-center gap-5">
              <div className="flex flex-col items-center">
                <span className="text-lg">🥇</span>
                {first.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={first.image}
                    alt=""
                    className="h-12 w-12 rounded-full object-cover ring-2 ring-amber-400"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-sm font-bold ring-2 ring-amber-400">
                    {(first.name || "?")[0]}
                  </div>
                )}
                <span className="mt-1 max-w-32 truncate text-sm font-semibold">
                  {first.name}
                </span>
                <span className="text-xs font-bold text-primary">
                  ⭐ {first.points}
                </span>
              </div>
              {rest.length > 0 && (
                <div className="flex flex-wrap items-start justify-center gap-6">
                  {rest.map((u, i) => (
                    <div key={u.id} className="flex flex-col items-center">
                      <span className="text-sm">
                        {i === 0 ? "🥈" : i === 1 ? "🥉" : "⭐"}
                      </span>
                      {u.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={u.image}
                          alt=""
                          className="h-8 w-8 rounded-full border object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full border bg-secondary text-xs">
                          {(u.name || "?")[0]}
                        </div>
                      )}
                      <span className="mt-0.5 max-w-24 truncate text-xs font-medium">
                        {u.name}
                      </span>
                      <span className="text-[10px] font-bold text-primary">
                        ⭐ {u.points}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              لا يوجد مساهمون في قسم الإعلام الآلي بعد.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
