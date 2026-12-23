import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getOfficialTransferDocument } from "@/lib/topic-document";
import { cachedTopicPdf } from "@/lib/topic-pdf-cache";
import { attachmentDisposition } from "@/lib/content-disposition";
import { libraryAssetIdFromUrl } from "@/lib/library-appwrite";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

// رابط عرض Appwrite يفتح الملف داخل المتصفح (inline)؛ نقطة download
// نفسها تردّ Content-Disposition: attachment فينزّل الملف مباشرة باسمه.
function appwriteDownloadUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (
      /(^|\.)cloud\.appwrite\.io$/.test(url.hostname) &&
      /\/storage\/buckets\/[^/]+\/files\/[^/]+\/view$/.test(url.pathname)
    ) {
      url.pathname = url.pathname.replace(/\/view$/, "/download");
      return url.toString();
    }
  } catch {}
  return null;
}

function signInRedirect(req: Request) {
  const url = new URL("/signin", req.url);
  const destination = new URL(req.url);
  url.searchParams.set("callbackUrl", `${destination.pathname}${destination.search}`);
  return NextResponse.redirect(url);
}

// تحميل كتاب من المكتبة — لا يبدأ إلا للمستخدم المسجّل، ثم يزيد العداد
// ويحوّل إلى رابط الملف (R2 أو Drive...).
export async function GET(req: Request, { params }: Ctx) {
  const session = await auth();
  if (!session?.user?.id) return signInRedirect(req);

  const { id } = await params;
  const book = await prisma.libraryBook
    .update({
      where: { id },
      data: { downloadsCount: { increment: 1 } },
    })
    .catch(() => null);
  if (!book?.downloadUrl) {
    return NextResponse.json({ error: "الكتاب غير موجود." }, { status: 404 });
  }
  const appwriteDownload = appwriteDownloadUrl(book.downloadUrl);
  if (appwriteDownload) {
    return new NextResponse(null, { status: 302, headers: { Location: appwriteDownload } });
  }
  if (libraryAssetIdFromUrl(book.downloadUrl)) {
    return new NextResponse(null, { status: 302, headers: { Location: book.downloadUrl } });
  }
  // For approved direct PDFs, reuse the reader's optional Appwrite cache.
  // Other links and any unavailable cache continue using their original URL.
  const official = getOfficialTransferDocument({ source: book.downloadUrl, files: [] });
  if (official) {
    const range = req.headers.get("range");
    if (range && !/^bytes=\d+-\d*$/.test(range)) return new NextResponse(null, { status: 416 });
    const cached = await cachedTopicPdf(official, range);
    if (cached?.body) {
      const headers = new Headers({ "Content-Type": "application/pdf", "Content-Disposition": attachmentDisposition(`${book.title}.pdf`), "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" });
      for (const name of ["content-length", "content-range", "accept-ranges"]) {
        const value = cached.headers.get(name); if (value) headers.set(name, value);
      }
      return new NextResponse(cached.body as unknown as BodyInit, { status: cached.status, headers });
    }
  }
  return NextResponse.redirect(book.downloadUrl);
}
