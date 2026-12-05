import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireNotesAdminApi } from "@/lib/notes-admin";
import { safeNotebookColor } from "@/lib/notes-colors";
import { deleteFile } from "@/lib/storage";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string }> };

function sanitizeCoverUrl(raw: unknown): string | null | undefined {
  if (raw === undefined) return undefined;
  const val = String(raw ?? "").trim();
  if (!val) return null;
  if (/^https?:\/\/\S+$/i.test(val) && val.length <= 1200) return val;
  throw new Error("Cover URL must start with http:// or https://");
}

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
    const existing = await prisma.notebook.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Notebook not found" }, { status: 404 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const data: {
      title?: string;
      subject?: string;
      description?: string;
      color?: string;
      coverUrl?: string | null;
      isPinned?: boolean;
    } = {};

    if (typeof body?.title === "string" && body.title.trim()) data.title = body.title.trim();
    if (typeof body?.subject === "string" && body.subject.trim()) data.subject = body.subject.trim();
    if (typeof body?.description === "string") data.description = body.description.trim();
    if (typeof body?.color === "string" && body.color) data.color = safeNotebookColor(body.color);
    if (typeof body?.isPinned === "boolean") data.isPinned = body.isPinned;

    if (body && "coverUrl" in body) {
      try {
        data.coverUrl = sanitizeCoverUrl(body.coverUrl);
      } catch (e) {
        return NextResponse.json(
          { success: false, error: e instanceof Error ? e.message : "Invalid cover URL" },
          { status: 400 },
        );
      }
      if (existing.coverUrl && existing.coverUrl !== data.coverUrl) {
        await deleteFile(existing.coverUrl).catch(() => null);
      }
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
    const existing = await prisma.notebook.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Notebook not found" }, { status: 404 });
    }

    await prisma.notebook.delete({ where: { slug } });
    await prisma.notebookPage.deleteMany({ where: { notebookSlug: slug } });
    if (existing.coverUrl) {
      await deleteFile(existing.coverUrl).catch(() => null);
    }

    return NextResponse.json({ success: true, message: "Notebook deleted" });
  } catch (error) {
    console.error("Notebook DELETE error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete notebook" }, { status: 500 });
  }
}
