"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { FeedAnnouncement } from "@/lib/dz-news/feed-announcements";

// بطاقة إعلان بشكل الموجز اليومي تمامًا:
// صورة أو صورتان أعلى البطاقة في معرض قابل للتمرير مثل الموجز/فيسبوك
// (أو خلفية متدرجة أنيقة بالصنف إن لم توجد صورة)،
// عنوان تمهيدي صغير، عنوان واضح، صنف، نص بثلاثة أسطر،
// وزر «المزيد» يوسّع البطاقة لعرض كل التفاصيل مثل فيسبوك،
// ثم سطر أخير فيه التاريخ وآخر أجل والمصدر.

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("ar-DZ", { day: "numeric", month: "long", year: "numeric" });
}

/** خلفية متدرجة أنيقة تحمل الصنف عند غياب الصور أو فشل تحميلها كلها */
function CardImageFallback({ category, kicker }: { category: string; kicker: string }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[16/8] max-h-60 w-full items-center justify-center overflow-hidden bg-gradient-to-bl from-primary/25 via-primary/10 to-red-500/15"
    >
      <span className="pointer-events-none absolute -left-2 top-1 select-none text-7xl font-bold text-primary/10">∑</span>
      <span className="pointer-events-none absolute -bottom-4 right-3 select-none text-7xl font-bold text-red-500/10">∫</span>
      <div className="px-6 text-center">
        <p className="text-[11px] font-semibold tracking-widest text-red-600 dark:text-red-400">{kicker}</p>
        <p className="mt-1 text-lg font-bold text-foreground/80">{category}</p>
        <p className="mt-1 text-[11px] tracking-widest text-muted-foreground">DocMath DZ</p>
      </div>
    </div>
  );
}

/**
 * معرض صور الإعلان: صورة أو صورتان مناسبتان تمامًا،
 * تمرير باللمس (swipe) وأسهم ونقاط وعدّاد، باتجاه عربي (RTL).
 * صورة واحدة تظهر وحدها دون أسهم أو نقاط.
 */
function CardImages({
  imageUrls,
  category,
  kicker,
  alt,
}: {
  imageUrls: string[];
  category: string;
  kicker: string;
  alt: string;
}) {
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const images = imageUrls.filter((u) => !failed.has(u)).slice(0, 2);
  if (images.length === 0) return <CardImageFallback category={category} kicker={kicker} />;
  const current = Math.min(index, images.length - 1);
  const go = (i: number) => setIndex(Math.max(0, Math.min(i, images.length - 1)));
  const multi = images.length > 1;

  return (
    <div
      dir="rtl"
      className="relative overflow-hidden"
      role={multi ? "region" : undefined}
      aria-roledescription={multi ? "carousel" : undefined}
      aria-label={multi ? `صور الإعلان: ${alt}` : undefined}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null || !multi) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) < 40) return;
        // في RTL: السحب لليسار = الصورة التالية، لليمين = السابقة
        go(current + (dx < 0 ? 1 : -1));
      }}
    >
      <div
        className="flex transition-transform duration-300 ease-out"
        style={{ transform: `translateX(${current * 100}%)` }}
      >
        {images.map((src, i) => (
          // صورة خارجية من صفحة المصدر؛ وسم img عادي حتى لا نحتاج إعداد نطاقات في next.config
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={multi ? `${alt} — صورة ${i + 1} من ${images.length}` : alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setFailed((prev) => new Set(prev).add(src))}
            className="aspect-[16/8] max-h-60 w-full shrink-0 select-none object-cover"
          />
        ))}
      </div>

      {multi && (
        <>
          <button
            type="button"
            onClick={() => go(current - 1)}
            disabled={current === 0}
            aria-label="الصورة السابقة"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-lg text-white backdrop-blur transition hover:bg-black/65 disabled:opacity-30"
          >
            ›
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            disabled={current === images.length - 1}
            aria-label="الصورة التالية"
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-lg text-white backdrop-blur transition hover:bg-black/65 disabled:opacity-30"
          >
            ‹
          </button>
          <span className="absolute left-2 top-2 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur">
            {current + 1}/{images.length}
          </span>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => go(i)}
                aria-label={`الصورة ${i + 1}`}
                aria-current={i === current}
                className={`h-2 rounded-full transition-all ${i === current ? "w-5 bg-white" : "w-2 bg-white/55 hover:bg-white/80"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** قائمة صور الإعلان مع التوافق الخلفي (imageUrl القديم) */
function announcementImages(item: FeedAnnouncement): string[] {
  const list = [...(item.imageUrls ?? []), ...(item.imageUrl ? [item.imageUrl] : [])];
  return [...new Set(list)].slice(0, 2);
}

/** نص بثلاثة أسطر وزر «المزيد» يوسّع كل التفاصيل داخل البطاقة مثل فيسبوك */
function ExpandableBody({ body, why }: { body: string; why?: string }) {
  const [open, setOpen] = useState(false);
  const hasMore = body.length > 170 || Boolean(why);
  return (
    <div className="mt-2">
      <p
        className={`whitespace-pre-line text-sm leading-7 text-muted-foreground ${open ? "" : "line-clamp-3"}`}
      >
        {body}
      </p>
      {open && why && (
        <p className="mt-3 border-r-2 border-primary/40 pr-3 text-xs leading-6 text-muted-foreground">
          <span className="font-semibold text-foreground">لماذا يهمّك؟ </span>
          {why}
        </p>
      )}
      {hasMore && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-1 text-xs font-semibold text-primary transition hover:underline"
        >
          {open ? "عرض أقل" : "المزيد…"}
        </button>
      )}
    </div>
  );
}

export function FeedAnnouncementCard({ item }: { item: FeedAnnouncement }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:border-primary/40">
      <CardImages imageUrls={announcementImages(item)} category={item.category} kicker={item.kicker} alt={item.title} />
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-wide text-red-600 dark:text-red-400">{item.kicker}</p>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
            {item.category}
          </span>
        </div>

        <h2 className="mt-2 text-base font-bold leading-relaxed text-foreground">{item.title}</h2>

        <ExpandableBody body={item.body} why={item.why} />

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-[11px] text-muted-foreground">
          <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
          {item.deadline && (
            <span className="font-semibold text-foreground">
              {item.deadlineLabel || "آخر أجل"}: {formatDate(item.deadline)}
            </span>
          )}
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ms-auto font-medium text-primary transition hover:underline"
          >
            المصدر: {item.sourceName} ↗
          </a>
        </div>
      </div>
    </article>
  );
}

// نسخة مصغّرة لإعلانات الجامعات القادمة من قاعدة البيانات (dz_phd_news)
// الصور اختيارية هنا (واحدة أو اثنتان بمعرض تمرير): تظهر إن وُجدت،
// ولا بديل متدرج حتى لا تثقل القائمة الطويلة.
export function DzNewsFeedCard({
  href,
  kicker,
  title,
  category,
  body,
  imageUrl,
  imageUrls,
  publishedAt,
  deadlineLabel,
  deadline,
  status,
  expired,
}: {
  href: string;
  kicker: string;
  title: string;
  category: string;
  body?: string;
  imageUrl?: string;
  imageUrls?: string[];
  publishedAt: string;
  deadlineLabel?: string;
  deadline?: string;
  status: string;
  expired?: boolean;
}) {
  const imgs = [...new Set([...(imageUrls ?? []), ...(imageUrl ? [imageUrl] : [])])].slice(0, 2);
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:border-primary/40">
      {imgs.length > 0 && (
        <CardImages imageUrls={imgs} category={category} kicker={kicker} alt={title} />
      )}
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-wide text-red-600 dark:text-red-400">{kicker}</p>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
            {category}
          </span>
        </div>
        <h2 className={`mt-2 text-base font-bold leading-relaxed ${expired ? "text-muted-foreground" : "text-foreground"}`}>
          <Link href={href} className="transition hover:text-primary">{title}</Link>
        </h2>
        {body && <ExpandableBody body={body} />}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-[11px] text-muted-foreground">
          <span>{publishedAt}</span>
          <span>{status}</span>
          {deadline && (
            <span className="font-semibold text-foreground">{deadlineLabel}: {deadline}</span>
          )}
          <Link href={href} className="ms-auto font-medium text-primary transition hover:underline">
            التفاصيل ←
          </Link>
        </div>
      </div>
    </article>
  );
}
