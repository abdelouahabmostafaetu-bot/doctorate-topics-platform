import Link from "next/link";
import { latestDzNews } from "@/lib/dz-news/harvest";

/** شريط آخر أخبار دكتوراه الرياضيات في الجزائر (يُجمع تلقائيًا من المواقع الرسمية). */
export async function DzNewsTicker() {
  const items = await latestDzNews(10);
  if (!items.length) return null;
  const row = (suffix: string) =>
    items.map((n) => (
      <a
        key={n.sourceUrl + suffix}
        href={n.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-6 inline-flex items-center gap-2 whitespace-nowrap text-sm hover:text-primary"
      >
        <span className="text-primary">●</span>
        <span className="text-muted-foreground">{n.university}:</span>
        <span className="font-medium">{n.title}</span>
        {n.deadline && (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-600">
            آخر أجل {n.deadline}
          </span>
        )}
      </a>
    ));
  return (
    <div className="border-b bg-primary/5" dir="rtl" aria-label="جديد الدكتوراه">
      <style>{`@keyframes dznews{from{transform:translateX(0)}to{transform:translateX(50%)}}@keyframes dzlabel{0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(-1.5px);opacity:.78}}.dznews-track{animation:dznews 60s linear infinite}.dznews-wrap:hover .dznews-track{animation-play-state:paused}.dznews-label{animation:dzlabel 2.6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.dznews-track,.dznews-label{animation:none}}`}</style>
      <div className="mx-auto flex w-full max-w-[1400px] items-center gap-4 px-4 py-2.5">
        <div className="dznews-wrap relative flex-1 overflow-hidden">
          <div className="dznews-track flex w-max">
            <div className="flex">{row("a")}</div>
            <div className="flex" aria-hidden="true">{row("b")}</div>
          </div>
        </div>
        <Link
          href="/dz-news"
          className="dznews-label inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary transition hover:opacity-80"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          جديد الدكتوراه
        </Link>
      </div>
    </div>
  );
}
