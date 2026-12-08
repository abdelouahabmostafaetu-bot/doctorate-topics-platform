import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { recordAnalytics } from "@/lib/analytics/store";
import { extractClientIp, slidingWindowLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
const COOKIE = "dm_analytics";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  // Only same-origin browser calls; no analytics payload, URLs, or personal details are accepted.
  const origin = request.headers.get("origin");
  try {
    if (!origin || new URL(origin).host !== request.headers.get("host")) return new NextResponse(null, { status: 403 });
  } catch { return new NextResponse(null, { status: 403 }); }
  const event = request.headers.get("x-analytics-event");
  if (event === "optout") {
    const response = new NextResponse(null, { status: 204 });
    response.cookies.set(COOKIE, "", { path: "/", maxAge: 0, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    return response;
  }
  if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return new NextResponse(null, { status: 204 });
  const visit = request.headers.get("x-analytics-session") ?? "";
  if (!UUID.test(visit) || (event !== "start" && event !== "tick")) return new NextResponse(null, { status: 400 });
  const gate = slidingWindowLimit(`site-analytics:${extractClientIp(request.headers)}`, 90, 60_000);
  if (!gate.allowed) return new NextResponse(null, { status: 429 });
  const incoming = request.headers.get("cookie")?.split(";").map(s => s.trim()).find(s => s.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? "";
  const token = UUID.test(incoming) ? incoming : randomUUID();
  try {
    await recordAnalytics(token, visit, event === "tick");
    const response = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    if (!UUID.test(incoming)) response.cookies.set(COOKIE, token, { path: "/", maxAge: 30 * 24 * 60 * 60, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    return response;
  } catch {
    return new NextResponse(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
