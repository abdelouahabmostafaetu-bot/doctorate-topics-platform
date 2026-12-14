import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CsNav } from "@/components/informatique/cs-nav";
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
    title: `${topic.title} | الإعلام الآلي — DocMath DZ`,
    description: `موضوع مسابقة دكتوراه الإعلام الآلي ${topic.year} في ${topic.universityAr} — ${topic.specialtyAr}، ملف PDF رسمي بقارئ مباشر${topic.hasSolution ? " مع الحل النموذجي" : ""}.`,
    alternates: { canonical: `https://docmathdz.dev/informatique/topics/${topic.slug}` },
  };
}

// صفحة موضوع إعلام آلي: قارئ PDF مباشر من المصدر الجامعي الرسمي
// + زر فتح المصدر الأصلي + الحل إن وجد، على نموذج مواضيع فرنسا.
export default async function InformatiqueTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = INFORMATIQUE_TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();

  const related = INFORMATIQUE_TOPICS.filter(
    (t) => t.slug !== topic.slug && (t.specialty === topic.specialty || t.university === topic.university),
  ).slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <CsNav current="/informatique/topics" />
      <p className="text-sm text-muted-foreground">
        <Link href="/informatique" className="hover:text-primary">الإعلام الآلي</Link>
        {" / "}
        <Link href="/informatique/topics" className="hover:text-primary">تصفح المواضيع</Link>
        {" / "}
        <span>{topic.universityAr} {topic.year}</span>
      </p>
      <h1 className="mt-3 text-2xl font-bold leading-relaxed" dir="auto">{topic.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>{topic.universityAr}</span>
        <span aria-hidden>·</span>
        <span>{topic.year}</span>
        <span aria-hidden>·</span>
        <span>{topic.specialtyAr}</span>
        {topic.durationMinutes && (
          <>
            <span aria-hidden>·</span>
            <span>المدة {topic.durationMinutes} دقيقة</span>
          </>
        )}
        {topic.hasSolution && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">مع الحل النموذجي</span>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a href={topic.pdfUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
          فتح ملف PDF من المصدر الرسمي
        </a>
        {topic.solutionUrl && (
          <a href={topic.solutionUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border px-5 py-2.5 text-sm transition hover:border-primary hover:text-primary">
            فتح الحل النموذجي
          </a>
        )}
      </div>

      <section aria-label="قارئ ملف الموضوع" className="mt-6 overflow-hidden rounded-2xl border bg-card">
        <iframe
          src={topic.pdfUrl}
          title={topic.title}
          className="h-[75vh] w-full"
          loading="lazy"
        />
      </section>
      <p className="mt-3 text-xs text-muted-foreground">
        إن لم يظهر القارئ داخل الصفحة بسبب إعدادات موقع الجامعة، استعمل زر فتح
        ملف PDF من المصدر الرسمي أعلاه.
      </p>

      {topic.solutionUrl && (
        <section aria-label="قارئ الحل النموذجي" className="mt-8">
          <h2 className="text-xl font-bold">الحل النموذجي</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
            <iframe
              src={topic.solutionUrl}
              title={`حل ${topic.title}`}
              className="h-[75vh] w-full"
              loading="lazy"
            />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold">مواضيع ذات صلة</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {related.map((item) => (
              <Link key={item.slug} href={`/informatique/topics/${item.slug}`} className="rounded-2xl border bg-card p-4 transition hover:border-primary hover:shadow-md">
                <div className="text-xs text-muted-foreground">{item.universityAr} · {item.year}</div>
                <div className="mt-1 font-semibold leading-relaxed" dir="auto">{item.module}</div>
                <div className="mt-1 text-sm text-muted-foreground">{item.specialtyAr}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
