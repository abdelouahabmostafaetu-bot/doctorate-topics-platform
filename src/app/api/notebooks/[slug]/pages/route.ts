import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireNotesAdminApi } from "@/lib/notes-admin";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const { slug } = await params;
    const pages = await prisma.notebookPage.findMany({
      where: { notebookSlug: slug },
      orderBy: { pageNumber: "asc" },
    });
    return NextResponse.json({ success: true, data: pages });
  } catch (error) {
    console.error("Notebook pages GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch pages" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: Ctx) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const { slug } = await params;
    const notebook = await prisma.notebook.findUnique({ where: { slug } });
    if (!notebook) {
      return NextResponse.json({ success: false, error: "Notebook not found" }, { status: 404 });
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const title = String(body?.title ?? "").trim();
    const content = String(body?.content ?? "");

    // رقم الفصل يُعطى تلقائيًا (آخر رقم + 1) ما لم يُحدَّد صراحةً
    let pageNumber = Number(body?.pageNumber);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      const last = await prisma.notebookPage.findFirst({
        where: { notebookSlug: slug },
        orderBy: { pageNumber: "desc" },
        select: { pageNumber: true },
      });
      pageNumber = last ? last.pageNumber + 1 : 1;
    }

    const exists = await prisma.notebookPage.findFirst({
      where: { notebookSlug: slug, pageNumber },
      select: { id: true },
    });
    if (exists) {
      return NextResponse.json(
        { success: false, error: `Chapter ${pageNumber} already exists` },
        { status: 400 },
      );
    }

    const page = await prisma.notebookPage.create({
      data: { notebookSlug: slug, pageNumber, title, content },
    });
    return NextResponse.json({ success: true, data: page }, { status: 201 });
  } catch (error) {
    console.error("Notebook page POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to create chapter" }, { status: 500 });
  }
}
