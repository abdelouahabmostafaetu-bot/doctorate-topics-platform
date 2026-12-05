import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireNotesAdminApi } from "@/lib/notes-admin";
import { safeNotebookColor } from "@/lib/notes-colors";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  const { slug } = await params;
  const notebook = await prisma.notebook.findUnique({ where: { slug } }).catch(() => null);
  if (!notebook) {
    return NextResponse.json({ success: false, error: "Notebook not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: notebook });
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const { slug } = await params;
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const data: { title?: string; subject?: string; description?: string; color?: string } = {};
    if (typeof body?.title === "string" && body.title.trim()) data.title = body.title.trim();
    if (typeof body?.subject === "string" && body.subject.trim()) data.subject = body.subject.trim();
    if (typeof body?.description === "string") data.description = body.description.trim();
    if (typeof body?.color === "string" && body.color) data.color = safeNotebookColor(body.color);

    const existing = await prisma.notebook.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Notebook not found" }, { status: 404 });
    }
    const notebook = await prisma.notebook.update({ where: { slug }, data });
    return NextResponse.json({ success: true, data: notebook });
  } catch (error) {
    console.error("Notebook PUT error:", error);
    return NextResponse.json({ success: false, error: "Failed to update notebook" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const { slug } = await params;
    const result = await prisma.notebook.deleteMany({ where: { slug } });
    if (result.count === 0) {
      return NextResponse.json({ success: false, error: "Notebook not found" }, { status: 404 });
    }
    // حذف كل فصول الدفتر
    await prisma.notebookPage.deleteMany({ where: { notebookSlug: slug } });
    return NextResponse.json({ success: true, message: "Notebook deleted" });
  } catch (error) {
    console.error("Notebook DELETE error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete notebook" }, { status: 500 });
  }
}
