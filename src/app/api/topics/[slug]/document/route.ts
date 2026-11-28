import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getUniversityCountryCode } from "@/lib/topic-scope";
import { checkGuestTopicAccess } from "@/lib/guest-topic-limit";
import { canProxyTopicDocument, getOfficialTransferDocument, getTopicDocument } from "@/lib/topic-document";
import { cachedTopicPdf } from "@/lib/topic-pdf-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = await prisma.topic.findUnique({
    where: { slug },
    include: { university: true },
  });
  if (!topic || topic.status !== "published" || !getUniversityCountryCode(topic.university)) {
    return NextResponse.json({ error: "الملف غير متاح." }, { status: 404 });
  }
  const session = await auth();
  if (!session?.user?.id && !(await checkGuestTopicAccess(slug, request.headers)).allowed) {
    return NextResponse.json({ error: "سجّل الدخول لقراءة هذا الموضوع." }, { status: 403 });
  }
  const range = request.headers.get("range");
  if (range && !/^bytes=\d+-\d*$/.test(range)) {
    return new NextResponse(null, { status: 416 });
  }
  const official = getOfficialTransferDocument(topic);
  if (official) {
    const cached = await cachedTopicPdf(official, range);
    if (cached?.body) {
      const headers = new Headers({
        "Content-Type": "application/pdf", "Content-Disposition": "inline",
        "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
      });
      for (const name of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
        const value = cached.headers.get(name);
        if (value) headers.set(name, value);
      }
      return new NextResponse(cached.body as unknown as BodyInit, { status: cached.status, headers });
    }
  }
  const original = getTopicDocument(topic);
  const candidates = [...new Set([original, official].filter((u): u is string => Boolean(u && canProxyTopicDocument(u))))];
  if (!candidates.length) {
    return NextResponse.json({ error: "المصدر غير متاح للعرض المباشر." }, { status: 404 });
  }
  try {
    // Follow only a bounded chain of redirects to explicitly approved hosts.
    let upstream: Response | undefined;
    for (const candidate of candidates) {
      let target = candidate;
      try {
        for (let hop = 0; hop < 4; hop++) {
          upstream = await fetch(target, {
            headers: { Accept: "application/pdf", ...(range ? { Range: range } : {}) },
            redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(30000),
          });
          if (upstream.status < 300 || upstream.status >= 400) break;
          const location = upstream.headers.get("location");
          if (!location) break;
          const next = new URL(location, target).toString();
          if (!canProxyTopicDocument(next)) break;
          await upstream.body?.cancel();
          target = next;
        }
      } catch {
        upstream = undefined;
        continue;
      }
      const type = upstream?.headers.get("content-type") || "";
      if (upstream && [200, 206].includes(upstream.status) && upstream.body &&
        /^(application\/pdf|application\/octet-stream)(\s*;|$)/i.test(type)) break;
      await upstream?.body?.cancel();
    }
    if (!upstream) return NextResponse.json({ error: "تعذر جلب الملف." }, { status: 502 });
    const type = upstream.headers.get("content-type") || "";
    if (![200, 206].includes(upstream.status) || !upstream.body || !/^(application\/pdf|application\/octet-stream)(\s*;|$)/i.test(type)) {
      return NextResponse.json({ error: "تعذر جلب ملف PDF من المصدر." }, { status: 502 });
    }
    const headers = new Headers({
      "Content-Type": "application/pdf", "Content-Disposition": "inline",
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    });
    for (const name of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new NextResponse(upstream.body as unknown as BodyInit, { status: upstream.status, headers });
  } catch {
    return NextResponse.json({ error: "تعذر الاتصال بالمصدر الرسمي." }, { status: 502 });
  }
}
