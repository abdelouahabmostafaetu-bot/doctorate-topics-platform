import Link from "next/link";
import { auth } from "@/auth";
import { newsCol } from "@/lib/dz-news/harvest";
import { DZ_SOURCES, SOURCE_WILAYA } from "@/lib/dz-news/sources";
import { DZ_WILAYAS, WILAYA_MAP } from "@/lib/dz-news/wilayas";
import {
  MATH_SPECIALTY_CATALOG,
  daysUntil,
  effectiveExpiry,
  isAnnouncementExpired,
  sortNewsByExpiry,
} from "@/lib/dz-news/extract-details";
import { FEED_ANNOUNCEMENTS } from "@/lib/dz-news/feed-announcements";
import { queryFeedAnnouncements } from "@/lib/dz-news/feed-store";
import {
  CATEGORY_KEYWORDS,
  FEED_CATEGORIES,
  classifyFeedItem,
  type FeedCategoryKey,
} from "@/lib/dz-news/feed-categories";
import { DzNewsAdminActions } from "@/components/dz-news-admin-actions";
import { FeedAnnouncementCard, DzNewsFeedCard } from "@/components/feed-announcement-card";

export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "https://docmathdz.dev/dz-news" },
  title: "إعلانات دكتوراه الرياضيات — الموجز",
  description: "موجز إعلانات مسابقات وتسجيلات ومنح دكتوراه الرياضيات، ببطاقات قصيرة ومواعيد ومصادر رسمية.",
};

type Params = Promise<{ q?: string; w?: string; kind?: string; cat?: string; page?: string }>;

const selectCls =
  "max-w-[42vw] cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[220px]";

const SPEC_LABELS = Object.fromEntries(MATH_SPECIALTY_CATALOG.map((s) => [s.key, s.labelAr]));

export default async function DzNewsPage({ searchParams }: { searchParams: Params }) {
  const p = await searchParams;
  const q = (p.q || "").trim();
  const w = (p.w || "").trim();
  const cat: FeedCategoryKey = FEED_CATEGORIES.some((c) => c.key === p.cat)
    ? (p.cat as FeedCategoryKey)
    : "";
  const hasFilters = !!(q || w || p.kind);
  const FEED_PAGE_SIZE = 30;
  const feedPage = Math.min(100, Math.max(1, Number.parseInt(p.page || "1", 10) || 1));

  const session = await auth().catch(() => null);
  const role = session?.user?.role;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  async function fetchItems() {
    const col = await newsCol();
    const filter: Record<string, unknown> = { hidden: false };
    if (w) {
      const sourceIds = DZ_SOURCES.filter((s) => s.wilaya === w).map((s) => s.id);
      filter.$or = [{ wilaya: w }, { sourceId: { $in: sourceIds } }];
    }
    if (p.kind === "reg") filter.registration = true;
    if (p.kind === "math") filter.mathSpecific = true;
    if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    return col.find(filter).limit(150).toArray();
  }

  let items: Awaited<ReturnType<typeof fetchItems>> = [];
  try {
    items = sortNewsByExpiry(await fetchItems());
  } catch {}

  // إعلانات الموجز: فرز الفئة والبحث داخل قاعدة البيانات قبل حدّ العرض،
  // مع عدّادات حقيقية لكل الفئات وزر «تحميل المزيد» تراكمي
  let visibleFeed = FEED_ANNOUNCEMENTS;
  let feedTotal = FEED_ANNOUNCEMENTS.length;
  const categoryCounts = new Map<FeedCategoryKey, number>();
  try {
    const res = await queryFeedAnnouncements({
      category: cat,
      q,
      limit: feedPage * FEED_PAGE_SIZE + FEED_ANNOUNCEMENTS.length,
    });
    const seen = new Set(res.items.map((x) => `${x.sourceUrl}\n${x.title}`));
    const qLower = q.toLowerCase();
    const staticMatching = FEED_ANNOUNCEMENTS.filter(
      (x) =>
        !seen.has(`${x.sourceUrl}\n${x.title}`) &&
        (!cat || classifyFeedItem(`${x.category} ${x.kicker} ${x.title}`) === cat) &&
        (!qLower ||
          `${x.title} ${x.body} ${x.kicker} ${x.category} ${x.sourceName}`
            .toLowerCase()
            .includes(qLower)),
    );
    visibleFeed = [...res.items, ...staticMatching]
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, feedPage * FEED_PAGE_SIZE);
    feedTotal = res.total + staticMatching.length;
    for (const [k, v] of res.counts) categoryCounts.set(k, v);
    for (const x of FEED_ANNOUNCEMENTS) {
      const k = classifyFeedItem(`${x.category} ${x.kicker} ${x.title}`);
      categoryCounts.set(k, (categoryCounts.get(k) ?? 0) + 1);
      categoryCounts.set("", (categoryCounts.get("") ?? 0) + 1);
    }
  } catch {}

  // عند اختيار فئة، تُصفّى إعلانات الجامعات أيضًا بكلمات الفئة نفسها
  const visibleItems = cat
    ? items.filter((n) =>
        CATEGORY_KEYWORDS[cat].some((kw) =>
          `${n.title} ${n.summaryText || ""}`.toLowerCase().includes(kw.toLowerCase()),
        ),
      )
    : items;

  const chipHref = (key: FeedCategoryKey) => {
    const params = new URLSearchParams();
    if (key) params.set("cat", key);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/dz-news?${qs}` : "/dz-news";
  };

  const todayLabel = new Date().toLocaleDateString("ar-DZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-3xl px-4 py-8">
      {/* ترويسة الموجز */}
      <header className="text-center">
        <p className="text-[11px] font-semibold tracking-widest text-red-600 dark:text-red-400">موجز DocMath DZ</p>
        <h1 className="mt-1 text-2xl font-bold">إعلانات دكتوراه الرياضيات</h1>
        <p className="mt-1 text-xs text-muted-foreground">{todayLabel} · مسابقات وتسجيلات ومنح، بمواعيد ومصادر رسمية</p>
        <div className="mx-auto mt-4 h-px max-w-md bg-gradient-to-l from-transparent via-red-500/50 to-transparent" />
      </header>

      <form method="get" action="/dz-news" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        {cat && <input type="hidden" name="cat" value={cat} />}
        <input name="q" defaultValue={p.q || ""} placeholder="ابحث في الإعلانات…"
          className="min-w-0 flex-1 border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary" />
        <button className="rounded-full bg-primary px-4 py-1 text-[11px] font-medium text-primary-foreground transition hover:opacity-90">بحث</button>
        <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2">
          <select name="w" defaultValue={w} className={selectCls} aria-label="الولاية">
            <option value="">كل الولايات</option>
            {DZ_WILAYAS.map((wl) => <option key={wl.code} value={wl.code}>{wl.name}</option>)}
          </select>
          <select name="kind" defaultValue={p.kind || ""} className={selectCls} aria-label="النوع">
            <option value="">كل الأنواع</option>
            <option value="reg">تسجيل / مسابقة</option>
            <option value="math">خاص بالرياضيات</option>
          </select>
          {hasFilters && <Link href="/dz-news" className="text-[11px] text-muted-foreground transition hover:text-destructive">مسح التصفية</Link>}
        </div>
      </form>

      {/* رقائق فئات الموجز: توظيف، منح دكتوراه، مسابقات… */}
      <nav
        aria-label="فئات الإعلانات"
        className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {FEED_CATEGORIES.map(({ key, label }) => {
          const active = cat === key;
          const count = categoryCounts.get(key) ?? 0;
          return (
            <Link
              key={key || "all"}
              href={chipHref(key)}
              aria-current={active ? "true" : undefined}
              className={
                active
                  ? "shrink-0 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm transition"
                  : "shrink-0 rounded-full border border-border bg-transparent px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/60 hover:text-foreground"
              }
            >
              {label}
              {count > 0 && (
                <span className={active ? "ms-1.5 opacity-80" : "ms-1.5 opacity-60"}>{count}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* إعلانات الموجز التحريرية، مصفّاة بالفئة والبحث */}
      {visibleFeed.length > 0 ? (
        <section className="mt-6 space-y-4" aria-label="إعلانات الموجز">
          {visibleFeed.map((item) => (
            // مرساة لكل إعلان: رابط الواجهة /dz-news#id يصل هنا بالضبط ويُبرز البطاقة
            <div
              key={item.id}
              id={item.id}
              className="scroll-mt-24 rounded-3xl transition target:ring-2 target:ring-red-500/70 target:ring-offset-2 target:ring-offset-background"
            >
              <FeedAnnouncementCard item={item} />
            </div>
          ))}
          {visibleFeed.length < feedTotal && (
            <div id="feed-load-more" className="scroll-mt-24 pt-2 text-center">
              <Link
                href={`/dz-news?${new URLSearchParams({
                  ...(cat ? { cat } : {}),
                  ...(q ? { q } : {}),
                  page: String(feedPage + 1),
                }).toString()}#feed-load-more`}
                className="inline-block rounded-full border border-border px-6 py-2 text-xs font-semibold text-foreground transition hover:border-primary/60 hover:text-primary"
              >
                تحميل المزيد ({visibleFeed.length} من {feedTotal})
              </Link>
            </div>
          )}
        </section>
      ) : (
        (cat || q) && (
          <div className="mt-6 rounded-2xl border border-dashed border-border px-4 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              لا إعلانات في هذه الفئة حاليًا. جرّب فئة أخرى أو امسح البحث.
            </p>
            <Link href="/dz-news" className="mt-2 inline-block text-xs font-medium text-primary hover:underline">
              عرض كل الإعلانات
            </Link>
          </div>
        )
      )}

      {/* إعلانات الجامعات من قاعدة البيانات */}
      {visibleItems.length > 0 ? (
        <section className="mt-8" aria-label="إعلانات الجامعات">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <h2 className="text-xs font-bold text-foreground">إعلانات الجامعات</h2>
            <span>{visibleItems.length} إعلان · مرتّبة حسب تاريخ انتهاء الصلاحية</span>
          </div>
          <div className="mt-3 space-y-4">
            {visibleItems.map((n) => {
              const wCode = n.wilaya || SOURCE_WILAYA[n.sourceId] || "00";
              const wLabel = WILAYA_MAP[wCode] || "";
              const exp = effectiveExpiry(n);
              const left = daysUntil(exp);
              const expired = isAnnouncementExpired(n);
              const closing = !expired && left !== null && left <= 7;
              const specs = (n.specialties ?? []).map((k) => SPEC_LABELS[k]).filter(Boolean).slice(0, 2);
              const status = expired
                ? "انتهى وقت التسجيل"
                : closing
                  ? "قارب على الانتهاء"
                  : "مفتوح / جارٍ";
              return (
                <div key={String(n._id)}>
                  <DzNewsFeedCard
                    href={`/dz-news/${String(n._id)}`}
                    kicker={[wLabel, n.university].filter(Boolean).join(" · ")}
                    title={n.title}
                    category={specs[0] || (n.registration ? "تسجيل / مسابقة" : "إعلان جامعي")}
                    body={n.summaryText || n.evidence}
                    publishedAt={n.publishedAt}
                    deadlineLabel={n.deadline || n.registrationEnd ? "آخر أجل" : n.examDate ? "المسابقة" : undefined}
                    deadline={exp || undefined}
                    status={`${status}${!expired && left !== null && left >= 0 ? ` · باقي ${left} يوم` : ""}${(n.pdfUrls?.length ?? 0) > 0 ? " · PDF مرفق" : ""}${n.official === false ? " · مصدر غير رسمي" : ""}`}
                    expired={expired}
                  />
                  {isAdmin && (
                    <div className="mt-1">
                      <DzNewsAdminActions sourceUrl={n.sourceUrl} closed={!!n.closed} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        !hasFilters || cat ? null : (
          <div className="py-16 text-center">
            <p className="text-sm text-muted-foreground">لا توجد إعلانات مطابقة حاليًا.</p>
          </div>
        )
      )}
    </div>
  );
}
