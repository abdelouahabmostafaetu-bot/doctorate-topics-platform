import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolveTimer } from "@/components/topics/solve-timer";
import { INFORMATIQUE_TOPICS } from "@/lib/static-informatique-topics";

export function generateStaticParams() {
  return INFORMATIQUE_TOPICS.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = INFORMATIQUE_TOPICS.find((t) => t.slug === slug);
  if (!topic) return {};
  return {
    robots: { index: false, follow: false },
    title: `مسابقة دكتوراه ${topic.year} — ${topic.universityAr} | الإعلام الآلي`,
    description: `موضوع مسابقة دكتوراه الإعلام الآلي ${topic.year} في ${topic.universityAr} — ${topic.specialtyAr}.`,
    alternates: {
      canonical: `https://docmathdz.dev/informatique/topics/${topic.slug}`,
    },
  };
}

type TopicSearchParams = {
  university?: string;
  specialty?: string;
  year?: string;
  solutions?: string;
};

export default async function InformatiqueTopicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<TopicSearchParams>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const topic = INFORMATIQUE_TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();

  const navParams = new URLSearchParams();
  if (sp.university) navParams.set("university", sp.university);
  if (sp.specialty) navParams.set("specialty", sp.specialty);
  if (sp.year) navParams.set("year", sp.year);
  if (sp.solutions) navParams.set("solutions", sp.solutions);
  const qs = navParams.toString() ? `?${navParams.toString()}` : "";

  const duration = topic.durationMinutes
    ? `${Math.floor(topic.durationMinutes / 60)}سا${topic.durationMinutes % 60 ? ` ${topic.durationMinutes % 60}د` : ""}`
    : null;

  const infoLine = [
    topic.specialtyAr,
    topic.module,
    duration ? `المدة: ${duration}` : null,
    topic.hasSolution ? "مع الحل" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
      <nav className="text-xs text-muted-foreground">
        <Link href={`/informatique/topics${qs}`} className="hover:text-primary">
          المواضيع
        </Link>
        {" / "}
        <span>{topic.universityAr}</span>
        {" / "}
        {topic.year}
      </nav>

      <header className="mt-3">
        <h1 className="truncate text-sm font-bold sm:text-base">
          مسابقة دكتوراه {topic.year} — {topic.universityAr}
        </h1>
        <p className="mt-1 truncate text-[11px] text-muted-foreground">
          {infoLine}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href={topic.sourceUrl ?? topic.pdfUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-primary"
          >
            🔗 المصدر الأصلي <span aria-hidden="true">↗</span>
          </a>
          {topic.solutionUrl && (
            <a
              href={topic.solutionUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-400"
            >
              ✅ الحل النموذجي <span aria-hidden="true">↗</span>
            </a>
          )}
          <SolveTimer />
        </div>
      </header>

      {topic.imageUrls && topic.imageUrls.length > 0 ? (
        <div className="mt-5 space-y-4">
          {topic.imageUrls.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`${topic.title} — صفحة ${i + 1}`} loading="lazy" className="w-full rounded-xl border bg-white" />
          ))}
        </div>
      ) : topic.pdfUrl ? (
        <div className="mt-5 overflow-hidden rounded-xl border bg-card">
          <iframe src={topic.pdfUrl} title={topic.title} className="h-[78vh] w-full bg-white" loading="lazy" />
        </div>
      ) : null}

      {topic.solutionUrl && (
        <details className="group mt-5">
          <summary className="inline-flex cursor-pointer select-none items-center gap-1 text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
            <span className="text-[10px] transition-transform group-open:rotate-90">
              ◀
            </span>
            الحل النموذجي
          </summary>
          <div className="mt-3 overflow-hidden rounded-xl border bg-card">
            <iframe
              src={topic.solutionUrl}
              title={`حل ${topic.title}`}
              className="h-[75vh] w-full bg-white"
              loading="lazy"
            />
          </div>
        </details>
      )}
    </div>
  );
}
