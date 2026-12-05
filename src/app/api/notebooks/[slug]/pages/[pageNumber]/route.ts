import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireNotesAdminApi } from "@/lib/notes-admin";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string; pageNumber: string }> };

function parseNumber(value: string): number | null {
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? null : n;
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  const { slug, pageNumber } = await params;
  const num = parseNumber(pageNumber);
  if (num === null) {
    return NextResponse.json({ success: false, error: "Invalid chapter number" }, { status: 400 });
  }
  const page = await prisma.notebookPage
    .findFirst({ where: { notebookSlug: slug, pageNumber: num } })
    .catch(() => null);
  if (!page) {
    return NextResponse.json({ success: false, error: "Chapter not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: page });
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const { slug, pageNumber } = await params;
    const num = parseNumber(pageNumber);
    if (num === null) {
      return NextResponse.json({ success: false, error: "Invalid chapter number" }, { status: 400 });
    }
    const page = await prisma.notebookPage.findFirst({ where: { notebookSlug: slug, pageNumber: num } });
    if (!page) {
      return NextResponse.json({ success: false, error: "Chapter not found" }, { status: 404 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const data: { title?: string; content?: string } = {};
    if (typeof body?.title === "string") data.title = body.title.trim();
    if (typeof body?.content === "string") data.content = body.content;

    const updated = await prisma.notebookPage.update({ where: { id: page.id }, data });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Notebook page PUT error:", error);
    return NextResponse.json({ success: false, error: "Failed to update chapter" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const { slug, pageNumber } = await params;
    const num = parseNumber(pageNumber);
    if (num === null) {
      return NextResponse.json({ success: false, error: "Invalid chapter number" }, { status: 400 });
    }
    const result = await prisma.notebookPage.deleteMany({ where: { notebookSlug: slug, pageNumber: num } });
    if (result.count === 0) {
      return NextResponse.json({ success: false, error: "Chapter not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Chapter deleted" });
  } catch (error) {
    console.error("Notebook page DELETE error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete chapter" }, { status: 500 });
  }
}
