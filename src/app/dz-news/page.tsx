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
import { listFeedAnnouncements } from "@/lib/dz-news/feed-store";
import { DzNewsAdminActions } from "@/components/dz-news-admin-actions";
import { FeedAnnouncementCard, DzNewsFeedCard } from "@/components/feed-announcement-card";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "إعلانات دكتوراه الرياضيات — الموجز",
  description: "موجز إعلانات مسابقات وتسجيلات ومنح دكتوراه الرياضيات، ببطاقات قصيرة ومواعيد ومصادر رسمية.",
};

type Params = Promise<{ q?: string; w?: string; kind?: string }>;
const selectCls =
  "max-w-[42vw] cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[220px]";

const SPEC_LABELS = Object.fromEntries(MATH_SPECIALTY_CATALOG.map((s) => [s.key, s.labelAr]));

export default async function DzNewsPage({ searchParams }: { searchParams: Params }) {
  const p = await searchParams;
  const q = (p.q || "").trim();
  const w = (p.w || "").trim();
  const hasFilters = !!(q || w || p.kind);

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

  // إعلانات الموجز: من قاعدة البيانات (تُضاف يوميًا عبر API) + الثابتة، دون تكرار
  let feedItems = FEED_ANNOUNCEMENTS;
  try {
    const fromDb = await listFeedAnnouncements(60);
    const seen = new Set(fromDb.map((x) => `${x.sourceUrl}\n${x.title}`));
    feedItems = [
      ...fromDb,
      ...FEED_ANNOUNCEMENTS.filter(
        (x) => !seen.has(`${x.sourceUrl}\n${x.title}`),
      ),
    ].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  } catch {}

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

      {/* إعلانات الموجز التحريرية */}
      {!hasFilters && feedItems.length > 0 && (
        <section className="mt-6 space-y-4" aria-label="إعلانات الموجز">
          {feedItems.map((item) => (
            <FeedAnnouncementCard key={item.id} item={item} />
          ))}
        </section>
      )}

      {/* إعلانات الجامعات من قاعدة البيانات */}
      {items.length > 0 ? (
        <section className="mt-8" aria-label="إعلانات الجامعات">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <h2 className="text-xs font-bold text-foreground">إعلانات الجامعات</h2>
            <span>{items.length} إعلان · مرتّبة حسب تاريخ انتهاء الصلاحية</span>
          </div>
          <div className="mt-3 space-y-4">
            {items.map((n) => {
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
        !hasFilters ? null : (
          <div className="py-16 text-center">
            <p className="text-sm text-muted-foreground">لا توجد إعلانات مطابقة حاليًا.</p>
          </div>
        )
      )}
    </div>
  );
}
