import Link from "next/link";
import { newsCol } from "@/lib/dz-news/harvest";
import { DZ_SOURCES } from "@/lib/dz-news/sources";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "أخبار دكتوراه الرياضيات في الجزائر",
  description: "إعلانات مسابقات وتسجيلات ونتائج الدكتوراه من المواقع الرسمية للجامعات الجزائرية ووزارة التعليم العالي، تُجمع تلقائيًا.",
};

type Params = Promise<{ q?: string; u?: string; kind?: string }>;
const selectCls =
  "max-w-[42vw] cursor-pointer border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground transition focus:border-primary focus:outline-none sm:max-w-[220px]";

export default async function DzNewsPage({ searchParams }: { searchParams: Params }) {
  const p = await searchParams;
  const q = (p.q || "").trim();
  let items: Awaited<ReturnType<typeof fetchItems>> = [];
  async function fetchItems() {
    const col = await newsCol();
    const filter: Record<string, unknown> = { hidden: false };
    if (p.u) filter.sourceId = p.u;
    if (p.kind === "reg") filter.registration = true;
    if (p.kind === "math") filter.mathSpecific = true;
    if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    return col.find(filter).sort({ publishedAt: -1, firstSeenAt: -1 }).limit(150).toArray();
  }
  try { items = await fetchItems(); } catch {}
  const qs = (o: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const m = { q: p.q, u: p.u, kind: p.kind, ...o };
    for (const [k, v] of Object.entries(m)) if (v) sp.set(k, v);
    const s = sp.toString();
    return `/dz-news${s ? `?${s}` : ""}`;
  };
  const sorted = [...DZ_SOURCES].sort((a, b) => a.name.localeCompare(b.name, "ar"));

  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-base font-bold">🔔 أخبار دكتوراه الرياضيات في الجزائر</h1>
        <span className="text-[11px] text-muted-foreground">تُفحص المصادر كل 6 ساعات</span>
      </div>
      <p className="mt-1 text-[11px] leading-6 text-muted-foreground">
        إعلانات المسابقات والتسجيلات والنتائج من المواقع الرسمية للجامعات الجزائرية ووزارة التعليم العالي. تحقّق دائمًا من الإعلان الأصلي قبل أي إجراء.
      </p>

      <form method="get" action="/dz-news" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <input name="q" defaultValue={p.q || ""} placeholder="ابحث في الإعلانات…"
          className="min-w-0 flex-1 border-0 border-b border-border bg-transparent px-1 py-1 text-xs text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary" />
        <button className="rounded-full bg-primary px-4 py-1 text-[11px] font-medium text-primary-foreground transition hover:opacity-90">بحث</button>
        <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2">
          <select name="u" defaultValue={p.u || ""} className={selectCls} aria-label="الجامعة">
            <option value="">كل الجامعات</option>
            {sorted.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select name="kind" defaultValue={p.kind || ""} className={selectCls} aria-label="النوع">
            <option value="">كل الأنواع</option>
            <option value="reg">تسجيل / مسابقة</option>
            <option value="math">خاص بالرياضيات</option>
          </select>
          {(p.q || p.u || p.kind) && <Link href="/dz-news" className="text-[11px] text-muted-foreground transition hover:text-destructive">مسح التصفية</Link>}
        </div>
      </form>

      <div className="mt-4 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />

      {items.length > 0 ? (
        <>
          <p className="mt-3 text-[11px] text-muted-foreground">{items.length} إعلان</p>
          <div className="mt-1 divide-y">
            {items.map((n, index) => (
              <a key={n.sourceUrl} href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 py-3">
                <span className="w-8 shrink-0 pt-0.5 text-center text-xs font-bold text-primary">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-relaxed transition group-hover:text-primary">{n.title}</span>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{n.university} · {n.publishedAt}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted-foreground">
                    {n.registration && <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />تسجيل / مسابقة</span>}
                    {n.verdict === "math" ? <span className="text-emerald-600 dark:text-emerald-400" title={n.evidence}>✓ رياضيات (تم التحقق من المحتوى)</span>
                      : n.verdict === "national" ? <span>إعلان وطني عام (يشمل الرياضيات)</span>
                      : <span>تحقّق من التخصصات في الإعلان الأصلي</span>}
                    {n.official === false && <span className="text-amber-600 dark:text-amber-400">مصدر غير رسمي — راجع الإعلان الأصلي</span>}
                  </div>
                </div>
                {n.deadline && (
                  <div className="shrink-0 pt-0.5 text-end text-[11px]">
                    <p className="text-muted-foreground">آخر أجل</p>
                    <p className="font-semibold text-amber-600 dark:text-amber-400">{n.deadline}</p>
                  </div>
                )}
              </a>
            ))}
          </div>
        </>
      ) : (
        <div className="py-16 text-center">
          <p className="text-sm text-muted-foreground">لا توجد إعلانات مطابقة حاليًا.</p>
          <p className="mt-2 text-[11px] text-muted-foreground">تُضاف الإعلانات الجديدة تلقائيًا، عُد لاحقًا.</p>
        </div>
      )}

      <section className="mt-10 border-t border-border pt-5">
        <h2 className="text-xs font-bold text-foreground">المصادر ({DZ_SOURCES.length})</h2>
        <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {sorted.map((s) => (
            <li key={s.id} className="text-[11px]">
              <a href={s.base} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground hover:text-primary">{s.name}</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
