import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notebooks Admin" };

export default async function NotebooksAdminPage() {
  let notebooks: { id: string; slug: string; title: string; subject: string; color: string; pageCount: number }[] = [];

  try {
    const [raw, groups] = await Promise.all([
      prisma.notebook.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.notebookPage.groupBy({ by: ["notebookSlug"], _count: { _all: true } }),
    ]);
    const counts = new Map(groups.map((g) => [g.notebookSlug, g._count._all]));
    notebooks = raw.map((nb) => ({
      id: nb.id,
      slug: nb.slug,
      title: nb.title,
      subject: nb.subject,
      color: nb.color,
      pageCount: counts.get(nb.slug) ?? 0,
    }));
  } catch {
    /* db unavailable */
  }

  return (
    <div className="min-h-screen pb-20 pt-8">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-8 border-b border-border pb-6">
          <Link href="/notes" className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary">
            ← Back to Books
          </Link>
          <h1 className="font-serif text-2xl font-bold text-foreground md:text-3xl">Notebooks Admin</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {notebooks.length} book{notebooks.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="mb-6">
          <Link
            href="/notes/admin/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus size={14} />
            Create Book
          </Link>
        </div>

        {notebooks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-14 text-center text-sm text-muted-foreground">
            No books yet. Create your first one.
          </div>
        ) : (
          <div className="space-y-2">
            {notebooks.map((nb) => (
              <div key={nb.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <div className="h-8 w-1 shrink-0 rounded-full" style={{ backgroundColor: nb.color }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-sm font-semibold text-foreground">{nb.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {nb.subject} · {nb.pageCount} chapter{nb.pageCount !== 1 ? "s" : ""}
                  </p>
                </div>
                <Link
                  href={`/notes/admin/${nb.slug}`}
                  className="shrink-0 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Manage
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
