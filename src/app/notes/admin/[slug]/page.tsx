import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NotebookAdminActions } from "@/components/notes/notebook-admin-actions";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const nb = await prisma.notebook.findUnique({ where: { slug } }).catch(() => null);
  return { title: nb ? `Manage: ${nb.title}` : "Manage Book" };
}

export default async function ManageNotebookPage({ params }: PageProps) {
  const { slug } = await params;

  const notebook = await prisma.notebook.findUnique({ where: { slug } }).catch(() => null);
  if (!notebook) notFound();

  const rawPages = await prisma.notebookPage
    .findMany({
      where: { notebookSlug: slug },
      orderBy: { pageNumber: "asc" },
      select: { id: true, pageNumber: true, title: true },
    })
    .catch(() => []);

  return (
    <div className="min-h-screen pb-20 pt-8">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-8 border-b border-border pb-6">
          <Link href="/notes/admin" className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary">
            ← All Books
          </Link>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-1 flex items-center gap-3">
                <div className="h-4 w-1 rounded-full" style={{ backgroundColor: notebook.color }} aria-hidden="true" />
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{notebook.subject}</p>
              </div>
              <h1 className="font-serif text-2xl font-bold text-foreground">{notebook.title}</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {rawPages.length} chapter{rawPages.length !== 1 ? "s" : ""}
              </p>
            </div>
            <Link
              href={`/notes/notebook/${slug}`}
              className="shrink-0 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              View
            </Link>
          </div>
        </div>

        <div className="mb-6">
          <Link
            href={`/notes/admin/${slug}/add`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus size={14} />
            Add Chapter
          </Link>
        </div>

        {rawPages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-14 text-center text-sm text-muted-foreground">
            No chapters yet. Add the first chapter.
          </div>
        ) : (
          <div className="space-y-2">
            {rawPages.map((page) => (
              <div key={page.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                  {page.pageNumber}
                </span>
                <p className="min-w-0 flex-1 truncate text-sm text-foreground">
                  {page.title || `Chapter ${page.pageNumber}`}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/notes/admin/${slug}/edit/${page.pageNumber}`}
                    className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Edit
                  </Link>
                  <NotebookAdminActions notebookSlug={slug} pageNumber={page.pageNumber} />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 rounded-xl border border-red-500/20 bg-red-950/10 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-400">Danger Zone</p>
          <NotebookAdminActions notebookSlug={slug} deleteNotebook />
        </div>
      </div>
    </div>
  );
}
