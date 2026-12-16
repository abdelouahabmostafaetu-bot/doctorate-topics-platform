import { NextRequest, NextResponse } from "next/server";
import {
  GATE_COOKIE,
  GATE_COOKIE_MAX_AGE,
  gateToken,
  timingSafeEqual,
} from "@/lib/site-gate";
import { extractClientIp, slidingWindowLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const limit = slidingWindowLimit(`gate:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "محاولات كثيرة، انتظر قليلًا ثم حاول مجددًا" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  const secret = process.env.SITE_SECRET_KEY;
  if (!secret) {
    return NextResponse.json(
      { error: "الموقع مغلق حاليًا" },
      { status: 503 },
    );
  }

  let key = "";
  try {
    const body = (await req.json()) as { key?: unknown };
    if (typeof body.key === "string") key = body.key;
  } catch {
    key = "";
  }

  if (!key || !timingSafeEqual(key, secret)) {
    return NextResponse.json({ error: "المفتاح غير صحيح" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(GATE_COOKIE, await gateToken(secret), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: GATE_COOKIE_MAX_AGE,
  });
  return res;
}
