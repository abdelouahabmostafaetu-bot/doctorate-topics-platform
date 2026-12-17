"use client";

import { useState } from "react";
import Link from "next/link";
import type { FeedAnnouncement } from "@/lib/dz-news/feed-announcements";

// بطاقة إعلان بشكل الموجز اليومي تمامًا:
// صورة أعلى البطاقة (أو خلفية متدرجة أنيقة بالصنف إن لم توجد صورة)،
// عنوان تمهيدي صغير، عنوان واضح، صنف، نص بثلاثة أسطر،
// وزر «المزيد» يوسّع البطاقة لعرض كل التفاصيل مثل فيسبوك،
// ثم سطر أخير فيه التاريخ وآخر أجل والمصدر.

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("ar-DZ", { day: "numeric", month: "long", year: "numeric" });
}

/** صورة الإعلان، أو بديل متدرج أنيق يحمل الصنف عند غياب الصورة أو فشل تحميلها */
function CardImage({
  imageUrl,
  category,
  kicker,
  alt,
}: {
  imageUrl?: string;
  category: string;
  kicker: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);
  if (imageUrl && !failed) {
    return (
      // صورة خارجية من صفحة المصدر؛ وسم img عادي حتى لا نحتاج إعداد نطاقات في next.config
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="aspect-[16/8] max-h-60 w-full object-cover"
      />
    );
  }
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
      <CardImage imageUrl={item.imageUrl} category={item.category} kicker={item.kicker} alt={item.title} />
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
// الصورة اختيارية هنا: تظهر إن وُجدت، ولا بديل متدرج حتى لا تثقل القائمة الطويلة.
export function DzNewsFeedCard({
  href,
  kicker,
  title,
  category,
  body,
  imageUrl,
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
  publishedAt: string;
  deadlineLabel?: string;
  deadline?: string;
  status: string;
  expired?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:border-primary/40">
      {imageUrl && !imgFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="aspect-[16/8] max-h-60 w-full object-cover"
        />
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
