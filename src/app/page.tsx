import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { DzNewsTicker } from "@/components/dz-news-ticker";
import { staticSuccessStories } from "@/lib/static-success-stories";
import { AdsterraNativeAd } from "@/components/ads/adsterra-ad";
import { listFeedAnnouncements } from "@/lib/dz-news/feed-store";
import { HomeAnnouncementsCarousel } from "@/components/home-announcements-carousel";
import { HomeCoursesSection } from "@/components/courses/home-courses-section";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const revalidate = 900; // ISR — تتجدد كل 15 دقيقة لتواكب تحديث الإعلانات كل 20 دقيقة

export const metadata = {
  alternates: { canonical: "https://docmathdz.dev" },
};

export default async function HomePage() {
  const t = getDictionary();
  const [latestTopics, topContributors, acceptedCount, latestSuccessStories, feedAnnouncements] =
    await Promise.all([
      prisma.topic.findMany({
        where: { status: "published" },
        orderBy: [{ year: "desc" }, { createdAt: "desc" }],
        take: 3,
        include: { university: true, specialty: true },
      }),
      prisma.user
        .findMany({
          where: { points: { gt: 0 } },
          orderBy: { points: "desc" },
          take: 5,
          select: { id: true, name: true, image: true, points: true },
        })
        .catch(
          () =>
            [] as Array<{
              id: string;
              name: string;
              image: string | null;
              points: number;
            }>,
        ),
      prisma.contribution
        .count({ where: { status: "accepted" } })
        .catch(() => 0),
      prisma.successStory.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { _count: { select: { likes: true } } },
      }),
      // أحدث إعلانات الموجز لكاروسيل الواجهة؛ فشلها لا يعطّل الصفحة
      listFeedAnnouncements(8).catch(() => []),
    ]);

  const [first, ...rest] = topContributors;
  const homepageStories = [
    ...staticSuccessStories.filter(
      (story) => !latestSuccessStories.some((db) => db.slug === story.slug),
    ),
    ...latestSuccessStories,
  ].slice(0, 3);
  const [featuredStory, ...otherStories] = homepageStories;

  // بيانات منظمة (JSON-LD) — تعريف الموقع لمحركات البحث
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DocMath DZ",
    alternateName: "منصة مواضيع دكتوراه الرياضيات في الجزائر",
    url: "https://docmathdz.dev",
    inLanguage: "ar",
  };

  return (
    <>
    <DzNewsTicker />
    <div className="mx-auto max-w-5xl px-4 py-10">
      {/* بيانات منظمة لمحركات البحث */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      {/* العنوان الرئيسي للمنصة */}
      <section className="text-center">
        <h1 className="text-3xl font-bold leading-relaxed md:text-4xl">
          <span className="text-foreground">{t.heroTitleA}</span>{" "}
          <span className="text-primary">{t.heroTitleB}</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          {t.heroSubtitle}
        </p>
        <div className="mt-6 grid grid-cols-6 items-stretch gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
          <Link
            href="/search"
            className="hero-nav-btn hero-nav-primary col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-blue-400/50 bg-transparent px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-blue-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 dark:bg-transparent dark:text-blue-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-blue-500/10 text-blue-700 dark:text-blue-400 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <span className="relative z-10">{t.navTopics}</span>
          </Link>
          <Link
            href="/theses"
            className="hero-nav-btn hero-nav-sky col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-sky-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-sky-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-400 hover:shadow-lg hover:shadow-sky-500/15 dark:bg-transparent dark:text-sky-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-sky-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              🎓
            </span>
            <span className="relative z-10">{t.navTheses}</span>
          </Link>
          <Link
            href="/international-theses"
            className="hero-nav-btn hero-nav-indigo col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-indigo-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-indigo-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-500/15 dark:bg-transparent dark:text-indigo-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-indigo-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              🌍
            </span>
            <span className="relative z-10">مذكرات ماستر حول العالم</span>
          </Link>
          <Link
            href="/competitions"
            className="hero-nav-btn hero-nav-cyan col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-cyan-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-cyan-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400 hover:shadow-lg hover:shadow-cyan-500/15 dark:bg-transparent dark:text-cyan-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-cyan-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              🌍
            </span>
            <span className="relative z-10">{t.navCompetitions}</span>
          </Link>
          <Link
            href="/library"
            className="hero-nav-btn hero-nav-violet col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-violet-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-violet-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-lg hover:shadow-violet-500/15 dark:bg-transparent dark:text-violet-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-violet-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              📚
            </span>
            <span className="relative z-10">{t.navLibrary}</span>
          </Link>
          <Link
            href="/world"
            className="hero-nav-btn hero-nav-emerald col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-emerald-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-emerald-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/15 dark:bg-transparent dark:text-emerald-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-emerald-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              🌍
            </span>
            <span className="relative z-10">{t.navWorld}</span>
          </Link>
          <Link
            href="/dz-news"
            className="hero-nav-btn hero-nav-blue col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2 rounded-full border border-blue-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-blue-700 transition hover:border-blue-500 dark:bg-transparent dark:text-blue-300"
          >
            <span className="relative z-10" aria-hidden="true">🎓</span>
            <span className="relative z-10">{t.navAnnouncements}</span>
          </Link>
          <Link
            href="/review"
            className="hero-nav-btn hero-nav-rose col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-rose-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-rose-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-lg hover:shadow-rose-500/15 dark:bg-transparent dark:text-rose-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-rose-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              🧬
            </span>
            <span className="relative z-10">{t.navReview}</span>
          </Link>
          <Link
            href="/coffee"
            className="hero-nav-btn hero-nav-amber col-span-3 w-full sm:w-auto min-h-[44px] justify-center text-center text-sm leading-snug group flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-amber-400/50 bg-white px-2 py-2 sm:px-5 sm:py-2.5 font-medium text-amber-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/15 dark:bg-transparent dark:text-amber-400"
          >
            <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 bg-amber-500/10 text-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-[12deg]">
              ☕
            </span>
            <span className="relative z-10">{t.navCoffee}</span>
          </Link>
        </div>
      </section>

      {/* كاروسيل الإعلانات: يتناوب كل 3 ثوانٍ، والضغط يفتح الإعلان نفسه */}
      <HomeAnnouncementsCarousel
        items={feedAnnouncements.map((a) => ({
          id: a.id,
          kicker: a.kicker,
          title: a.title,
          category: a.category,
          deadline: a.deadline,
          deadlineLabel: a.deadlineLabel,
          imageUrls: a.imageUrls,
        }))}
      />

      {/* دورات الأساتذة المدفوعة — تظهر للأدمن فقط حاليًا دون التأثير على بقية الزوار */}
      <HomeCoursesSection />

      <AdsterraNativeAd className="mt-12" />

      {featuredStory && (
        <section
          className="mt-12 border-y border-slate-200 py-7 dark:border-border sm:mt-16 sm:py-10"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-current/60" />
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">
                  {t.storiesKicker}
                </p>
              </div>
              <h2 className="mt-2 text-lg font-bold tracking-tight sm:text-xl">
                {t.storiesTitle}
              </h2>
            </div>
            <Link
              href="/guide/success-stories"
              className="text-[11px] font-semibold text-primary transition hover:underline"
            >
              {t.storiesArchive}
            </Link>
          </div>

          <article className="mt-6 border-r-2 border-primary/70 pr-4 sm:mt-8 sm:pr-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted-foreground">
              <span className="font-semibold text-foreground/80">
                {t.featuredStory}
              </span>
              <span>·</span>
              <span>{featuredStory.name || t.anonymousResearcher}</span>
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
                href={`/guide/success-stories/${featuredStory.slug}`}
                className="font-semibold text-primary transition hover:underline"
              >
                {t.readFullStory}
              </Link>
              <span className="text-muted-foreground">
                {featuredStory.viewCount} {t.reads}
              </span>
              <span className="text-muted-foreground">
                {featuredStory._count.likes} {t.likes}
              </span>
            </div>
          </article>

          {otherStories.length > 0 && (
            <div className="mt-6 border-t border-slate-200 dark:border-border sm:mt-8">
              {otherStories.map((story) => (
                <Link
                  key={story.id}
                  href={`/guide/success-stories/${story.slug}`}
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
                      {story.name || t.anonymousResearcher}
                      {story.university ? ` · ${story.university}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-primary">
                    {t.read}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-semibold">{t.latestTopics}</h2>
        {/* ثلاثة مواضيع فقط — بدون صناديق، مع خط فاصل جميل بين كل موضوعين */}
        <div className="mt-2">
          {latestTopics.map((t, i) => (
            <div key={t.id}>
              {i > 0 && (
                <div
                  aria-hidden
                  className="h-px bg-gradient-to-l from-transparent via-primary/40 to-transparent"
                />
              )}
              <Link href={`/topics/${t.slug}`} className="group block py-4">
                <h3 className="font-semibold transition group-hover:text-primary">
                  {t.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  🏛️ {t.university.nameAr} · 🎓 {t.specialty.nameAr} · 📅{" "}
                  {t.year}
                </p>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">{t.topContributors}</h2>
          <Link
            href="/contributors"
            className="text-sm text-primary underline-offset-2 hover:underline"
          >
            {t.fullLeaderboard}
          </Link>
        </div>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          {t.contributorsNoteA}{" "}
          <strong>{acceptedCount}</strong> {t.contributorsNoteB}
        </p>
        {first ? (
          /* شكل هرمي: أكبر مساهم في القمة، ثم البقية في سطر ثانٍ */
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
            {t.noContributors}
          </p>
        )}
      </section>
    </div>
    </>
  );
}
