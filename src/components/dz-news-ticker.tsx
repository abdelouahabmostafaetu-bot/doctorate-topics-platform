import Link from "next/link";
import { latestDzNews } from "@/lib/dz-news/harvest";

/** شريط آخر أخبار دكتوراه الرياضيات في الجزائر (يُجمع تلقائيًا من المواقع الرسمية). */
export async function DzNewsTicker() {
  const items = await latestDzNews(10);
  if (!items.length) return null;
  const row = (suffix: string) =>
    items.map((n) => (
      <a key={n.sourceUrl + suffix} href={n.sourceUrl} target="_blank" rel="noopener noreferrer"
        className="mx-6 inline-flex items-center gap-2 whitespace-nowrap text-sm hover:text-primary">
        <span className="text-primary">●</span>
        <span className="text-muted-foreground">{n.university}:</span>
        <span className="font-medium">{n.title}</span>
        {n.deadline && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-600">آخر أجل {n.deadline}</span>}
      </a>
    ));
  return (
    <div className="border-b bg-primary/5" dir="rtl" aria-label="آخر أخبار الدكتوراه">
      <style>{`@keyframes dznews{from{transform:translateX(0)}to{transform:translateX(50%)}}.dznews-track{animation:dznews 60s linear infinite}.dznews-wrap:hover .dznews-track{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.dznews-track{animation:none}}`}</style>
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2">
        <Link href="/dz-news" className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">🔔 آخر أخبار الدكتوراه</Link>
        <div className="dznews-wrap relative flex-1 overflow-hidden">
          <div className="dznews-track flex w-max">
            <div className="flex">{row("a")}</div>
            <div className="flex" aria-hidden="true">{row("b")}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
