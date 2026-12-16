import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { attachmentDisposition } from "@/lib/content-disposition";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new NextResponse(null, { status: 401 });
  }
  const { id } = await params;
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    return new NextResponse(null, { status: 404 });
  }

  const asset = await prisma.topicOfficialAsset.findUnique({
    where: { id },
  });
  if (!asset) {
    return new NextResponse(null, { status: 404 });
  }

  const download = request.nextUrl.searchParams.get("download") === "1";
  const headers = new Headers({
    "Content-Type": asset.mimeType || "application/octet-stream",
    "Content-Length": String(asset.sizeBytes || asset.data.byteLength),
    "Content-Disposition": download
      ? attachmentDisposition(asset.fileName)
      : "inline",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  });

  return new NextResponse(new Uint8Array(asset.data), {
    status: 200,
    headers,
  });
}
