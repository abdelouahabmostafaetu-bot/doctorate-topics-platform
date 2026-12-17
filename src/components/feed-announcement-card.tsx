import Link from "next/link";
import type { FeedAnnouncement } from "@/lib/dz-news/feed-announcements";

// بطاقة إعلان بشكل الموجز اليومي:
// عنوان تمهيدي صغير، عنوان واضح، صنف، نص قصير، سبب الأهمية،
// ثم سطر أخير فيه التاريخ وآخر أجل والمصدر.

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("ar-DZ", { day: "numeric", month: "long", year: "numeric" });
}

export function FeedAnnouncementCard({ item }: { item: FeedAnnouncement }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-red-600 dark:text-red-400">{item.kicker}</p>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
          {item.category}
        </span>
      </div>

      <h2 className="mt-2 text-base font-bold leading-relaxed text-foreground">{item.title}</h2>

      <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.body}</p>

      {item.why && (
        <p className="mt-3 border-r-2 border-primary/40 pr-3 text-xs leading-6 text-muted-foreground">
          <span className="font-semibold text-foreground">لماذا يهمّك؟ </span>
          {item.why}
        </p>
      )}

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
    </article>
  );
}

// نسخة مصغّرة لإعلانات الجامعات القادمة من قاعدة البيانات (dz_phd_news)
export function DzNewsFeedCard({
  href,
  kicker,
  title,
  category,
  body,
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
  publishedAt: string;
  deadlineLabel?: string;
  deadline?: string;
  status: string;
  expired?: boolean;
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-red-600 dark:text-red-400">{kicker}</p>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
          {category}
        </span>
      </div>
      <h2 className={`mt-2 text-base font-bold leading-relaxed ${expired ? "text-muted-foreground" : "text-foreground"}`}>
        <Link href={href} className="transition hover:text-primary">{title}</Link>
      </h2>
      {body && <p className="mt-2 line-clamp-3 text-sm leading-7 text-muted-foreground">{body}</p>}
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
    </article>
  );
}
