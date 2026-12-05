import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";
import { requireNotesAdminApi } from "@/lib/notes-admin";
import { safeNotebookColor } from "@/lib/notes-colors";

export const dynamic = "force-dynamic";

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

    // slug لاتيني؛ للعناوين العربية نستخدم رقمًا زمنيًا كي لا يكون فارغًا
    const slug = slugify(title) || `notebook-${Date.now().toString(36)}`;
    const existing = await prisma.notebook.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "A notebook with this title already exists" },
        { status: 400 },
      );
    }

    const notebook = await prisma.notebook.create({
      data: {
        title,
        slug,
        subject: String(body?.subject ?? "Mathematics").trim() || "Mathematics",
        description: String(body?.description ?? "").trim(),
        color: safeNotebookColor(body?.color),
        isPublished: true,
      },
    });
    return NextResponse.json({ success: true, data: notebook }, { status: 201 });
  } catch (error) {
    console.error("Notebook POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to create notebook" }, { status: 500 });
  }
}
