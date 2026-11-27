import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { extractRequestMetaFromHeaders } from "@/lib/request-meta";

export const dynamic = "force-dynamic";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

// نبضة تواجد سريعة: تعيد 204 فورًا للزوار غير المسجّلين دون أي تحويل لـ /signin
export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !OBJECT_ID_REGEX.test(userId)) {
    return new NextResponse(null, {
      status: 204,
      headers: { "x-presence": "anonymous" },
    });
  }

  const body = (await request.json().catch(() => null)) as {
    path?: string;
    title?: string;
  } | null;
  const path =
    typeof body?.path === "string" && body.path.startsWith("/")
      ? body.path.slice(0, 300)
      : null;
  const title =
    typeof body?.title === "string" ? body.title.slice(0, 200) : null;
  const meta = extractRequestMetaFromHeaders(request.headers);

  try {
    const prev = path
      ? await prisma.user.findUnique({
          where: { id: userId },
          select: { lastPath: true },
        })
      : null;

    await prisma.user.update({
      where: { id: userId },
      data: {
        lastSeenAt: new Date(),
        ...(path ? { lastPath: path, lastPathTitle: title } : {}),
        ...(meta.ip ? { lastIp: meta.ip } : {}),
        ...(meta.userAgent ? { lastUserAgent: meta.userAgent } : {}),
        ...(meta.country ? { lastCountry: meta.country } : {}),
        ...(meta.city ? { lastCity: meta.city } : {}),
      },
    });

    if (path && prev && prev.lastPath !== path) {
      await prisma.userActivity.create({
        data: { userId, action: "view", path, label: title },
      });
    }
  } catch {
    // تجاهل الأخطاء العابرة
  }

  return new NextResponse(null, {
    status: 204,
    headers: { "x-presence": "ok" },
  });
}
