import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { requireNotesAdminApi } from "@/lib/notes-admin";
import { safeNotebookColor } from "@/lib/notes-colors";

export const dynamic = "force-dynamic";

function sanitizeCoverUrl(raw: unknown): string | null {
  const val = String(raw ?? "").trim();
  if (!val) return null;
  if (/^https?:\/\/\S+$/i.test(val) && val.length <= 1200) return val;
  return null;
}

function buildStarterContent(template: string, chapterTitle: string): string {
  const heading = chapterTitle.trim() || "Introduction";
  switch (template) {
    case "resume":
      return `## ${heading}\n\n### 1. Définitions fondamentales\n\n> **Définition.** Soit $E$ un ensemble...\n\n### 2. Résultats principaux\n\n> **Théorème.** Soit $f : E \\to F$...\n\n*Démonstration.* \n\n$$\\forall x \\in E, \\quad f(x) = \\dots$$\n\n### 3. Exemples & Remarques\n\n- **Exemple 1 :** \n- **Remarque :** \n`;
    case "theorems":
      return `## ${heading}\n\n> **Théorème 1.** \n\n*Preuve.* $\\square$\n\n---\n\n> **Lemme 1.** \n\n*Preuve.* $\\square$\n\n---\n\n> **Proposition 1.** \n`;
    case "research":
      return `## ${heading}\n\n### Context & Motivation\n\n\n### Key Ideas & Observations\n\n$$\n\n$$\n\n### Open Questions / To Verify\n\n- [ ] \n`;
    default:
      return `## ${heading}\n\n`;
  }
}

export async function GET() {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const [notebooks, groups] = await Promise.all([
      prisma.notebook.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.notebookPage.groupBy({ by: ["notebookSlug"], _count: { _all: true } }),
    ]);
    const counts = new Map(groups.map((g) => [g.notebookSlug, g._count._all]));
    const data = notebooks.map((nb) => ({ ...nb, pageCount: counts.get(nb.slug) ?? 0 }));
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Notebooks GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch notebooks" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const title = String(body?.title ?? "").trim();
    if (!title) {
      return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    }

    const rawCover = String(body?.coverUrl ?? "").trim();
    const coverUrl = sanitizeCoverUrl(rawCover);
    if (rawCover && !coverUrl) {
      return NextResponse.json(
        { success: false, error: "Cover URL must start with http:// or https://" },
        { status: 400 },
      );
    }

    const baseSlug = slugify(title) || `notebook-${Date.now().toString(36)}`;
    let slug = baseSlug;
    const existing = await prisma.notebook.findUnique({ where: { slug } });
    if (existing) {
      slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    const firstChapterTitle = String(body?.firstChapterTitle ?? "").trim() || "Chapter 1";
    const template = String(body?.template ?? "blank").trim();
    const initialContent =
      typeof body?.firstChapterContent === "string" && body.firstChapterContent.trim()
        ? body.firstChapterContent
        : buildStarterContent(template, firstChapterTitle);

    const notebook = await prisma.notebook.create({
      data: {
        title,
        slug,
        subject: String(body?.subject ?? "Mathematics").trim() || "Mathematics",
        description: String(body?.description ?? "").trim(),
        color: safeNotebookColor(body?.color),
        coverUrl,
        isPinned: Boolean(body?.isPinned),
        isPublished: true,
      },
    });

    // إنشاء الفصل الأول تلقائيًا مع الدفتر
    await prisma.notebookPage.create({
      data: {
        notebookSlug: slug,
        pageNumber: 1,
        title: firstChapterTitle,
        content: initialContent,
      },
    });

    return NextResponse.json(
      { success: true, data: { ...notebook, firstChapterNumber: 1 } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Notebook POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to create notebook" }, { status: 500 });
  }
}
