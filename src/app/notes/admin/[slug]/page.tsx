import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NotebookAdminActions } from "@/components/notes/notebook-admin-actions";
import { NotebookSettingsForm } from "@/components/notes/notebook-settings-form";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const nb = await prisma.notebook.findUnique({ where: { slug } }).catch(() => null);
  return { title: nb ? `Edit: ${nb.title}` : "Edit Notebook" };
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
    <div className="min-h-screen pb-20 pt-7">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <Link
              href="/notes"
              className="mb-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              ← Back to Notebooks
            </Link>
            <h1 className="font-serif text-2xl font-bold text-foreground">{notebook.title}</h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/notes/notebook/${slug}`}
              className="inline-flex h-7 items-center rounded-md border border-border px-3 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Read Book
            </Link>
            <Link
              href={`/notes/admin/${slug}/add`}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Plus size={12} />
              Add Chapter
            </Link>
          </div>
        </div>

        {/* تعديل بيانات الكتاب والغلاف (رابط أو رفع صورة) */}
        <NotebookSettingsForm
          slug={notebook.slug}
          initialTitle={notebook.title}
          initialSubject={notebook.subject}
          initialDescription={notebook.description}
          initialColor={notebook.color}
          initialCoverUrl={notebook.coverUrl ?? null}
          initialPinned={Boolean(notebook.isPinned)}
        />

        {/* قائمة الفصول */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Chapters ({rawPages.length})
          </h2>
          <Link
            href={`/notes/admin/${slug}/add`}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Plus size={12} /> New chapter
          </Link>
        </div>

        {rawPages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-xs text-muted-foreground">
            No chapters yet. Click &ldquo;Add Chapter&rdquo; to start writing.
          </div>
        ) : (
          <div className="space-y-2">
            {rawPages.map((page) => (
              <div key={page.id} className="flex items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted font-mono text-xs font-semibold text-muted-foreground">
                  {page.pageNumber}
                </span>
                <p className="min-w-0 flex-1 truncate text-sm text-foreground">
                  {page.title || `Chapter ${page.pageNumber}`}
                </p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Link
                    href={`/notes/admin/${slug}/edit/${page.pageNumber}`}
                    className="rounded border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    Edit
                  </Link>
                  <NotebookAdminActions notebookSlug={slug} pageNumber={page.pageNumber} />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-xl border border-red-500/20 bg-red-950/10 p-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-red-400">Danger Zone</p>
          <NotebookAdminActions notebookSlug={slug} deleteNotebook />
        </div>
      </div>
    </div>
  );
}
