import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  NotebooksExplorer,
  type NotebookSummary,
} from "@/components/notes/notebooks-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Research Journal",
  description: "Personal research notebooks — theories, theorems, definitions and observations in mathematics.",
};

async function getNotebooks(): Promise<NotebookSummary[]> {
  try {
    const [notebooks, groups] = await Promise.all([
      prisma.notebook.findMany({ where: { isPublished: true }, orderBy: { createdAt: "desc" } }),
      prisma.notebookPage.groupBy({ by: ["notebookSlug"], _count: { _all: true } }),
    ]);
    const counts = new Map(groups.map((g) => [g.notebookSlug, g._count._all]));
    return notebooks.map((nb) => ({
      id: nb.id,
      slug: nb.slug,
      title: nb.title,
      subject: nb.subject,
      description: nb.description,
      color: nb.color,
      coverUrl: nb.coverUrl ?? null,
      isPinned: Boolean(nb.isPinned),
      pageCount: counts.get(nb.slug) ?? 0,
      createdAt: nb.createdAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export default async function NotesPage() {
  const notebooks = await getNotebooks();
  return <NotebooksExplorer notebooks={notebooks} />;
}
