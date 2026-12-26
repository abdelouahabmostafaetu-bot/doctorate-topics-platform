import { correctedOfficialSource } from "@/lib/official-source-corrections";
import { cache } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { MathContent } from "@/components/math-content";
import { CopyLatexButton } from "@/components/copy-latex-button";
import { ReportButton } from "@/components/report-button";
import { TopicAiNotice } from "@/components/topics/topic-ai-notice";
import { TopicTopControls } from "@/components/topics/topic-top-controls";
import { TopicAiPolish } from "@/components/topics/topic-ai-polish";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { deleteTopicAction } from "@/app/admin/topics/actions";
import SuggestSolution from "@/components/SuggestSolution";
import { checkFreeTopicAccess } from "@/lib/free-topic-limit";
import { PREMIUM_ENABLED } from "@/lib/premium-flag";
import { ForeignPdfReader } from "@/components/topics/foreign-pdf-reader";
import { getUniversityCountryCode } from "@/lib/topic-scope";
import { ensureStaticWorldTopics, isStaticWorldTopicSlug } from "@/lib/ensure-static-world-topics";
import { canProxyTopicDocument, getOfficialTransferDocument, getProxyDocumentCandidates, getTopicDocument } from "@/lib/topic-document";
import { AdsterraBannerAd } from "@/components/ads/adsterra-ad";

export const dynamic = "force-dynamic";

const getTopicBySlug = cache(async (slug: string) =>
  prisma.topic.findUnique({
    where: { slug },
    include: { university: true, specialty: true },
  }),
);

const examTypeLabel: Record<string, string> = {
  general: "مسابقة عامة",
  specialty: "مسابقة تخصص",
};

type TopicSearchParams = {
  university?: string;
  specialty?: string;
  year?: string;
};

function isDeadLegacyBlobUrl(url: string): boolean {
  return url.toLowerCase().includes(".blob.core.windows.net");
}

function getPublicSourceUrl(source: string | null | undefined): string | null {
  const value = source?.trim() ?? "";
  if (!value || isDeadLegacyBlobUrl(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export default async function TopicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<TopicSearchParams>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  let topic = await getTopicBySlug(slug);
  if (!topic && isStaticWorldTopicSlug(slug)) {
    await ensureStaticWorldTopics();
    topic = await prisma.topic.findUnique({
      where: { slug },
      include: { university: true, specialty: true },
    });
  }
  if (!topic || topic.status !== "published") notFound();

  const session = await auth();
  const userId = session?.user?.id ?? null;
  const role = session?.user?.role;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  // Premium: الأجنبي كله + الجزائري دون حد. المجاني: 20 موضوعًا جزائريًا مختلفًا فقط.
  const isPremium =
    isAdmin || Boolean(session?.user?.isPremium);
  if (PREMIUM_ENABLED && !isPremium) {
    if (getUniversityCountryCode(topic.university)) {
      redirect("/upgrade?from=world");
    }
    if (userId) {
      const freeAccess = await checkFreeTopicAccess(userId, topic.slug);
      if (!freeAccess.allowed) redirect("/upgrade?from=topics");
    }
  }

  const [favorite, progress] = await Promise.all([
    userId
      ? prisma.favorite.findUnique({
          where: { userId_topicId: { userId, topicId: topic.id } },
        })
      : Promise.resolve(null),
    userId
      ? prisma.topicProgress.findUnique({
          where: { userId_topicId: { userId, topicId: topic.id } },
        })
      : Promise.resolve(null),
  ]);

  const navParams = new URLSearchParams();
  if (sp.university) navParams.set("university", sp.university);
  if (sp.specialty) navParams.set("specialty", sp.specialty);
  if (sp.year) navParams.set("year", sp.year);
  const qs = navParams.toString() ? "?" + navParams.toString() : "";

  const duration = topic.durationMinutes
    ? `${Math.floor(topic.durationMinutes / 60)}سا${topic.durationMinutes % 60 ? ` ${topic.durationMinutes % 60}د` : ""}`
    : null;
  const infoLine = [
    examTypeLabel[topic.examType] ?? topic.examType,
    topic.specialty.nameAr,
    topic.coefficient != null ? `المعامل: ${topic.coefficient}` : null,
    duration ? `المدة: ${duration}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const sourceUrl = getPublicSourceUrl(correctedOfficialSource(topic.source ?? ""));
  const isForeignTopic = Boolean(getUniversityCountryCode(topic.university));
  const officialDocument = isForeignTopic ? getOfficialTransferDocument(topic) : null;
  const documentUrl = isForeignTopic ? (officialDocument ?? getProxyDocumentCandidates(topic)[0] ?? getTopicDocument(topic)) : null;
  const readerUrl = documentUrl && (officialDocument || canProxyTopicDocument(documentUrl))
    ? `/api/topics/${encodeURIComponent(topic.slug)}/document`
    : documentUrl;
  const officialPaperFiles = topic.files
    .filter((f) => f.kind === "official_paper")
    .map((f) => ({
      url: f.url,
      fileName: f.fileName,
      sizeBytes: f.sizeBytes,
    }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: `مسابقة دكتوراه ${topic.year} — ${topic.university.nameAr} — ${topic.specialty.nameAr}`,
    description: `موضوع ${examTypeLabel[topic.examType] ?? topic.examType} في مسابقة الالتحاق بالدكتوراه في الرياضيات، تخصص ${topic.specialty.nameAr} — ${topic.university.nameAr} — دورة ${topic.year}، مع نص التمارين كاملًا.`,
    url: "https://docmathdz.dev/topics/" + topic.slug,
    ...(sourceUrl ? { isBasedOn: sourceUrl } : {}),
    inLanguage: "fr",
    isAccessibleForFree: true,
    educationalLevel: "دكتوراه",
    learningResourceType: "موضوع مسابقة",
    about: topic.specialty.nameAr,
    dateModified: topic.updatedAt.toISOString(),
    provider: {
      "@type": "Organization",
      name: "DocMath DZ",
      url: "https://docmathdz.dev",
    },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav className="text-xs text-muted-foreground">
        <Link href={"/search" + qs} className="hover:text-primary">
          المواضيع
        </Link>
        {" / "}
        <span>{topic.university.nameAr}</span>
        {" / "}
        {topic.year}
      </nav>
      <header className="mt-3">
        {progress && (
          <p className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 ring-1 ring-emerald-500/30">
            ✅ أنهيت حل هذا الموضوع
          </p>
        )}
        <h1 className="truncate text-sm font-bold sm:text-base">
          مسابقة دكتوراه {topic.year} — {topic.university.nameAr}
          {topic.examNumber != null &&
            ` — الموضوع ${String(topic.examNumber).padStart(2, "0")}`}
        </h1>
        <p className="mt-1 truncate text-[11px] text-muted-foreground">
          {infoLine}
        </p>
        <TopicTopControls
          topicId={topic.id}
          slug={topic.slug}
          sourceUrl={sourceUrl}
          initialFavorited={Boolean(favorite)}
          initialDone={Boolean(progress)}
          isLoggedIn={Boolean(userId)}
          isAdmin={isAdmin}
          initialOfficialFiles={officialPaperFiles}
        />
        {isAdmin && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Link
              href={"/admin/topics/" + topic.id}
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
            >
              ✏️ تعديل
            </Link>
            <TopicAiPolish topicId={topic.id} />
            <ConfirmActionButton
              action={deleteTopicAction.bind(null, topic.id)}
              confirmText="حذف هذا الموضوع نهائيًا مع ملفاته؟"
              label="🗑 حذف"
              pendingLabel="جارٍ الحذف…"
              redirectTo={"/search" + qs}
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs text-muted-foreground transition hover:border-destructive hover:text-destructive disabled:opacity-50"
            />
          </div>
        )}
        {isAdmin && topic.source && !sourceUrl && (
          <p
            dir="ltr"
            className="mt-2 truncate text-left text-[10px] text-muted-foreground"
          >
            {topic.source}
          </p>
        )}
      </header>
      {documentUrl && readerUrl && <ForeignPdfReader url={readerUrl} sourceUrl={officialDocument ?? sourceUrl ?? documentUrl} />}
      <TopicAiNotice
        handwritten={topic.slug.includes("-manuscrit")}
        noDate={topic.slug.includes("-manuscrit") && topic.year === 2000}
      />
      <div className="mt-4 divide-y">
        {topic.problems.map((p, index) => {
          const displayNumber = index + 1;
          return (
            <article
              key={`${p.problemNumber}-${index}`}
              dir="ltr"
              className="py-5 text-left"
            >
              <div className="flex items-center gap-3">
                <h2 className="shrink-0 text-sm font-bold">
                  Exercice {displayNumber}
                </h2>
                <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                <ReportButton
                  topicId={topic.id}
                  problemNumber={displayNumber}
                  compact
                />
              </div>
              <div className="mt-3">
                <MathContent
                  content={
                    // التنبيه اليدوي صار شريطًا في أعلى الموضوع،
                    // فلا نكرره داخل التمرين الأول
                    index === 0 && topic.slug.includes("-manuscrit")
                      ? p.statement.replace(/^> ⚠️[^\n]*\n\n/, "")
                      : p.statement
                  }
                />
              </div>
              {!isForeignTopic && (
                <div className="mt-1 flex justify-start">
                  <CopyLatexButton value={p.statement} />
                </div>
              )}
              {isAdmin && isForeignTopic && p.remark && (
                <div className="mt-3 border-s-2 border-amber-400 ps-3">
                  <MathContent content={p.remark} />
                </div>
              )}
              {p.hasSolution && p.solution && (
                <details className="group mt-3">
                  <summary className="inline-flex cursor-pointer select-none items-center gap-1 text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
                    <span className="text-[10px] transition-transform group-open:rotate-90">
                      ◀
                    </span>
                    الحل
                  </summary>
                  <div className="mt-2 border-s-2 border-primary/30 ps-3">
                    <MathContent content={p.solution} />
                  </div>
                </details>
              )}
              <SuggestSolution
                topicId={topic.id}
                problemNumber={displayNumber}
                hasSolution={Boolean(p.solution)}
              />
            </article>
          );
        })}
      </div>
      <AdsterraBannerAd className="mt-8 border-t border-border pt-6" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = await getTopicBySlug(slug);
  if (!topic) return { title: "موضوع غير موجود" };
  const examLabel = examTypeLabel[topic.examType] ?? topic.examType;
  const pageTitle = `مسابقة دكتوراه ${topic.year} ${topic.university.nameAr} — ${examLabel} ${topic.specialty.nameAr}`;
  const pageDescription = `موضوع ${examLabel} في مسابقة الالتحاق بالدكتوراه في الرياضيات، تخصص ${topic.specialty.nameAr} — ${topic.university.nameAr} — دورة ${topic.year}. نص التمارين كاملًا بعرض رياضي واضح على DocMath DZ.`;
  const canonical = "https://docmathdz.dev/topics/" + topic.slug;
  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      type: "article",
      url: canonical,
    },
  };
}
