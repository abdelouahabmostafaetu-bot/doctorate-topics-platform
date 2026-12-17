"use client";

// كاروسيل إعلانات الواجهة الرئيسية: يتناوب كل 3 ثوانٍ تحت أزرار الواجهة،
// والضغط على إعلان يفتح صفحة الإعلانات عند ذلك الإعلان بالضبط (/dz-news#id).
// يتوقف التناوب عند مرور الفأرة أو اللمس أو التركيز، ويحترم تقليل الحركة.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type HomeAnnouncement = {
  id: string;
  kicker: string;
  title: string;
  category: string;
  deadline?: string;
  deadlineLabel?: string;
  imageUrls?: string[];
};

const ROTATE_MS = 3000;

function formatDeadline(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("ar-DZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function HomeAnnouncementsCarousel({
  items,
}: {
  items: HomeAnnouncement[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % items.length),
      ROTATE_MS,
    );
    return () => clearInterval(t);
  }, [paused, items.length, index]);

  if (items.length === 0) return null;

  const go = (i: number) =>
    setIndex(((i % items.length) + items.length) % items.length);

  return (
    <section dir="rtl" aria-label="أحدث إعلانات الرياضيات" className="mt-10">
      <style>{`@keyframes dm-ann-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold sm:text-lg">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" />
          </span>
          إعلانات الرياضيات
        </h2>
        <Link
          href="/dz-news"
          className="text-[11px] font-semibold text-primary transition hover:underline"
        >
          كل الإعلانات ←
        </Link>
      </div>

      <div
        className="relative mt-3 overflow-hidden rounded-3xl border border-border shadow-sm"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(e) => {
          setPaused(true);
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          touchStartX.current = null;
          if (start !== null) {
            const dx = e.changedTouches[0].clientX - start;
            // RTL: السحب لليمين = التالي، لليسار = السابق
            if (dx > 40) go(index + 1);
            else if (dx < -40) go(index - 1);
          }
          setPaused(false);
        }}
      >
        <div className="relative aspect-[16/10] w-full sm:aspect-[16/6]">
          {items.map((item, i) => {
            const active = i === index;
            const image = item.imageUrls?.[0];
            const deadline = formatDeadline(item.deadline);
            return (
              <Link
                key={item.id}
                href={`/dz-news#${encodeURIComponent(item.id)}`}
                aria-hidden={!active}
                tabIndex={active ? 0 : -1}
                className={`absolute inset-0 block transition-opacity duration-700 ${
                  active
                    ? "z-10 opacity-100"
                    : "pointer-events-none z-0 opacity-0"
                }`}
              >
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image}
                    alt=""
                    loading={i === 0 ? "eager" : "lazy"}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-bl from-slate-800 via-slate-900 to-red-950">
                    <span
                      aria-hidden
                      className="absolute -left-2 top-0 select-none text-[9rem] font-bold leading-none text-white/5"
                    >
                      Σ
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/10" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-bold">
                      {item.category}
                    </span>
                    {item.kicker && (
                      <span className="text-[11px] font-semibold text-red-200">
                        {item.kicker}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 line-clamp-2 max-w-3xl text-base font-bold leading-7 sm:text-2xl sm:leading-9">
                    {item.title}
                  </h3>
                  {deadline && (
                    <p className="mt-1.5 text-[11px] text-white/85 sm:text-xs">
                      {item.deadlineLabel || "آخر أجل"}: {deadline}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* شريط تقدم التناوب */}
        {items.length > 1 && !paused && (
          <div className="absolute inset-x-0 top-0 z-20 h-0.5 bg-white/20">
            <div
              key={index}
              className="h-full origin-right bg-red-500"
              style={{
                animation: `dm-ann-progress ${ROTATE_MS}ms linear forwards`,
              }}
            />
          </div>
        )}

        {/* النقاط */}
        {items.length > 1 && (
          <div className="absolute bottom-3 left-4 z-20 flex items-center gap-1.5 sm:bottom-4 sm:left-6">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                aria-label={`الإعلان ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index
                    ? "w-6 bg-white"
                    : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
