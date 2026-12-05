import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NotebookMarkdown } from "@/components/notes/notebook-markdown";
import { NotebookReader, type ReaderSection } from "@/components/notes/notebook-reader";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const nb = await prisma.notebook.findFirst({ where: { slug, isPublished: true } }).catch(() => null);
  if (!nb) return { title: "Notebook Not Found" };
  return {
    title: `${nb.title} | Research Journal`,
    description: nb.description || `${nb.title} — a research notebook in ${nb.subject}.`,
  };
}

export default async function NotebookViewerPage({ params }: PageProps) {
  const { slug } = await params;

  const notebook = await prisma.notebook.findFirst({ where: { slug, isPublished: true } }).catch(() => null);
  if (!notebook) notFound();

  const rawPages = await prisma.notebookPage
    .findMany({ where: { notebookSlug: slug }, orderBy: { pageNumber: "asc" } })
    .catch(() => []);

  const sections: ReaderSection[] = rawPages.map((p) => ({
    pageNumber: p.pageNumber,
    title: p.title,
    content: <NotebookMarkdown source={p.content} />,
  }));

  return (
    <main className="min-h-screen pb-20 pt-8">
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <Link
          href="/notes"
          className="notes-no-print mb-8 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          All Books
        </Link>

        <NotebookReader
          slug={notebook.slug}
          title={notebook.title}
          subject={notebook.subject}
          description={notebook.description}
          color={notebook.color}
          sections={sections}
        />
      </div>
    </main>
  );
}
