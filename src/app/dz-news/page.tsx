import Link from "next/link";
import { auth } from "@/auth";
import { newsCol } from "@/lib/dz-news/harvest";
import { DZ_SOURCES, SOURCE_WILAYA } from "@/lib/dz-news/sources";
import { DZ_WILAYAS, WILAYA_MAP } from "@/lib/dz-news/wilayas";
import { DzNewsAdminActions } from "@/components/dz-news-admin-actions";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "أخبار دكتوراه الرياضيات في الجزائر",
  description: "إعلانات مسابقات وتسجيلات ونتائج دكتوراه الرياضيات في الجزائر.",
};

type Params = Promise<{ q?: string; w?: string; kind?: string }>;
const selectCls =
  "max-w-[42vw] cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[220px]";

export default async function DzNewsPage({ searchParams }: { searchParams: Params }) {
  const p = await searchParams;
  const q = (p.q || "").trim();
  const w = (p.w || "").trim();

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
    return col.find(filter).sort({ publishedAt: -1, firstSeenAt: -1 }).limit(150).toArray();
  }

  let items: Awaited<ReturnType<typeof fetchItems>> = [];
  try { items = await fetchItems(); } catch {}

  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap items-center gap-2">
        <svg className="h-4 w-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
          <path d="M18 14h-8" />
          <path d="M15 18h-5" />
          <path d="M10 6h8v4h-8V6Z" />
        </svg>
        <h1 className="text-base font-bold">أخبار دكتوراه الرياضيات في الجزائر</h1>
      </div>

      <form method="get" action="/dz-news" className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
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
          {(q || w || p.kind) && <Link href="/dz-news" className="text-[11px] text-muted-foreground transition hover:text-destructive">مسح التصفية</Link>}
        </div>
      </form>

      <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />

      {items.length > 0 ? (
        <>
          <p className="mt-3 text-[11px] text-muted-foreground">{items.length} إعلان</p>
          <div className="mt-1 divide-y">
            {items.map((n, index) => {
              const wCode = n.wilaya || SOURCE_WILAYA[n.sourceId] || "00";
              const wLabel = WILAYA_MAP[wCode] || "";
              return (
                <div key={n.sourceUrl} className="py-3">
                  <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3">
                    <span className="w-8 shrink-0 pt-0.5 text-center text-xs font-bold text-primary">{String(index + 1).padStart(2, "0")}</span>
                    <div className="min-w-0 flex-1">
                      <span className={`block text-sm font-medium leading-relaxed transition group-hover:text-primary ${n.closed ? "text-muted-foreground" : ""}`}>
                        {n.title}
                      </span>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {wLabel ? `${wLabel} · ` : ""}{n.university} · {n.publishedAt}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted-foreground">
                        {n.closed ? (
                          <span className="inline-flex items-center gap-1 font-medium text-destructive">
                            <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
                            انتهى وقت التسجيل
                          </span>
                        ) : n.registration ? (
                          <span className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            تسجيل / مسابقة
                          </span>
                        ) : null}
                        {n.verdict === "math" ? <span className="text-emerald-600 dark:text-emerald-400" title={n.evidence}>✓ رياضيات</span>
                          : n.verdict === "national" ? <span>إعلان وطني عام</span>
                          : null}
                        {n.official === false && <span className="text-amber-600 dark:text-amber-400">مصدر غير رسمي</span>}
                      </div>
                    </div>
                    {n.deadline && (
                      <div className="shrink-0 pt-0.5 text-end text-[11px]">
                        <p className="text-muted-foreground">آخر أجل</p>
                        <p className={`font-semibold ${n.closed ? "text-muted-foreground line-through" : "text-amber-600 dark:text-amber-400"}`}>{n.deadline}</p>
                      </div>
                    )}
                  </a>
                  {isAdmin && (
                    <div className="ms-11">
                      <DzNewsAdminActions sourceUrl={n.sourceUrl} closed={!!n.closed} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-16 text-center">
          <p className="text-sm text-muted-foreground">لا توجد إعلانات مطابقة حاليًا.</p>
        </div>
      )}
    </div>
  );
}
