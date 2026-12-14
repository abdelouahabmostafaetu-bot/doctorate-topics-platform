import Link from "next/link";
import { INFORMATIQUE_NEWS } from "@/lib/informatique-content";

/** شريط آخر أخبار دكتوراه الإعلام الآلي فقط — منفصل تمامًا عن أخبار الرياضيات. */
export function CsNewsTicker() {
  if (!INFORMATIQUE_NEWS.length) return null;

  const row = (suffix: string) =>
    INFORMATIQUE_NEWS.map((n) => (
      <Link
        key={n.id + suffix}
        href="/informatique/news"
        className="mx-6 inline-flex items-center gap-2 whitespace-nowrap text-sm transition hover:text-red-600 dark:hover:text-red-400"
      >
        <span className="text-red-600 dark:text-red-400">●</span>
        <span className="text-muted-foreground">{n.university}:</span>
        <span className="font-medium">{n.title}</span>
        {(n.deadline || n.registrationEnd) && (
          <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-xs font-medium text-red-600 dark:text-red-400">
            آخر أجل {n.deadline || n.registrationEnd}
          </span>
        )}
      </Link>
    ));

  return (
    <div
      className="border-b border-red-500/20 bg-red-500/[0.06] dark:bg-red-500/10"
      dir="rtl"
      aria-label="جديد دكتوراه الإعلام الآلي"
    >
      <style>{`@keyframes csnews{from{transform:translateX(0)}to{transform:translateX(50%)}}@keyframes cslabel{0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(-1.5px);opacity:.78}}.csnews-track{animation:csnews 60s linear infinite}.csnews-wrap:hover .csnews-track{animation-play-state:paused}.csnews-label{animation:cslabel 2.6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.csnews-track,.csnews-label{animation:none}}`}</style>
      <div className="mx-auto flex w-full max-w-[1400px] items-center gap-4 px-4 py-2.5">
        <div className="csnews-wrap relative flex-1 overflow-hidden">
          <div className="csnews-track flex w-max">
            <div className="flex">{row("a")}</div>
            <div className="flex" aria-hidden="true">
              {row("b")}
            </div>
          </div>
        </div>
        <Link
          href="/informatique/news"
          className="csnews-label inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-red-600 transition hover:opacity-80 dark:text-red-400"
        >
          <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse dark:bg-red-500" />
          جديد الإعلام الآلي
        </Link>
      </div>
    </div>
  );
}
