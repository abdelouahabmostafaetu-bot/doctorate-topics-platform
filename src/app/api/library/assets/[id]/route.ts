import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getLibraryAsset, libraryConfig, validLibraryAssetId } from "@/lib/library-appwrite";
import { attachmentDisposition } from "@/lib/content-disposition";
import { PREMIUM_ENABLED } from "@/lib/premium-flag";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request, {params}: {params: Promise<{id:string}>}) {
  const session = await auth();
  if (!session?.user?.id) return new NextResponse(null, {status:401});
  const {id} = await params;
  if (!validLibraryAssetId(id)) return new NextResponse(null, {status:404});
  const suffix = `/api/library/assets/${id}`;
  const cover = id.startsWith("libc-");
  if (
    PREMIUM_ENABLED &&
    !cover &&
    !session.user.isPremium &&
    session.user.role !== "ADMIN" &&
    session.user.role !== "SUPER_ADMIN"
  ) {
    return NextResponse.redirect(new URL("/upgrade?from=library", request.url));
  }
  const book = await prisma.libraryBook.findFirst({where: cover ? {coverUrl:suffix} : {downloadUrl:suffix}, select:{title:true}});
  if (!book) return new NextResponse(null, {status:404});
  const range = request.headers.get("range");
  if (range && !/^bytes=\d+-\d*$/.test(range)) return new NextResponse(null, {status:416});
  const config = libraryConfig(); if (!config) return new NextResponse(null, {status:503});
  try {
    const response = await getLibraryAsset(config, id, range);
    const type = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
    if (![200,206].includes(response.status) || !response.body || (cover ? !["image/png","image/jpeg","image/webp"].includes(type) : !["application/pdf","application/octet-stream"].includes(type))) { await response.body?.cancel(); return new NextResponse(null, {status:502}); }
    const headers = new Headers({"Content-Type":cover ? type : "application/pdf", "Content-Disposition":cover ? "inline" : attachmentDisposition(`${book.title}.pdf`), "Cache-Control":cover ? "private, max-age=86400" : "private, no-store", "X-Content-Type-Options":"nosniff"});
    for (const name of ["content-length", "content-range", "accept-ranges"]) {const value = response.headers.get(name); if (value) headers.set(name,value);}
    return new NextResponse(response.body as unknown as BodyInit, {status:response.status,headers});
  } catch { return new NextResponse(null, {status:502}); }
}
