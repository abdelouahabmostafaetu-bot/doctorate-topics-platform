import NextAuth from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authConfig } from "./auth.config";

// إعداد آمن للـ Edge (صفر استعلامات قاعدة بيانات) — الحماية تتم عبر authorized() في auth.config.ts
const { auth } = NextAuth(authConfig);

// ===== طبقة 1: صد مسارات فحص الثغرات الآلي =====
const BLOCKED_PATTERNS: RegExp[] = [
  /^\/wp-/i,
  /\.php$/i,
  /^\/\.env/i,
  /^\/\.git/i,
  /^\/\.aws/i,
  /^\/phpmyadmin/i,
  /^\/cgi-bin/i,
  /^\/xmlrpc/i,
  /\.(sql|bak|old|backup|tar|gz|rar|7z)$/i,
];

// ===== طبقة 2: حظر بصمات الروبوتات والسكرابرز =====
const BOT_UA_PATTERNS: RegExp[] = [
  /python-requests/i,
  /python-urllib/i,
  /httpx/i,
  /aiohttp/i,
  /curl\//i,
  /wget/i,
  /scrapy/i,
  /beautifulsoup/i,
  /headlesschrome/i,
  /phantomjs/i,
  /puppeteer/i,
  /playwright/i,
  /selenium/i,
  /bot\b/i,
  /crawler/i,
  /spider/i,
  /scraper/i,
  /postmanruntime/i,
  /insomnia/i,
  /go-http-client/i,
  /java\//i,
  /libwww/i,
  /node-fetch/i,
  /undici/i,
  /axios\//i,
];

function isBot(req: NextRequest): boolean {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || ua.length < 20) return true;
  return BOT_UA_PATTERNS.some((re) => re.test(ua));
}

function isBotExemptPath(pathname: string): boolean {
  return (
    pathname.startsWith("/api/auth") ||
    pathname === "/api/presence" ||
    pathname.startsWith("/api/presence/") ||
    pathname.startsWith("/api/mcp") ||
    pathname.startsWith("/api/bot/") ||
    pathname.startsWith("/api/telegram/") ||
    pathname.startsWith("/api/sndl/") ||
    pathname === "/api/theses/harvest" ||
    pathname === "/api/solutions/moderate"
  );
}

// ===== طبقة 3: تقييد معدل الطلبات في الذاكرة (صفر اتصالات بقاعدة البيانات) =====
type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) {
      if (now > b.reset) buckets.delete(k);
    }
  }
  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

function tooMany(retryAfterSec: number): NextResponse {
  return new NextResponse("Too Many Requests", {
    status: 429,
    headers: { "Retry-After": String(retryAfterSec) },
  });
}

function extractClientIp(req: NextRequest): string {
  return (
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

const authHandler = auth((req) => {
  const { pathname } = req.nextUrl;
  const ip = extractClientIp(req);

  if (pathname.startsWith("/api/auth")) {
    if (!rateLimit(`auth:${ip}`, 30, 60_000)) return tooMany(60);
  } else if (
    pathname.startsWith("/api/pdf") ||
    pathname.startsWith("/api/offline-export")
  ) {
    if (!rateLimit(`pdf:${ip}`, 10, 60_000)) return tooMany(120);
  } else if (pathname.startsWith("/topics")) {
    if (!rateLimit(`topics:${ip}`, 60, 60_000)) return tooMany(60);
  } else if (pathname.startsWith("/api/")) {
    if (!rateLimit(`api:${ip}`, 120, 60_000)) return tooMany(60);
  }

  return NextResponse.next();
});

const runAuthHandler = authHandler as unknown as (
  req: NextRequest,
) => Response | Promise<Response>;

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    process.env.PRIVATE_SITE_MODE !== "true" &&
    (pathname.startsWith("/_next/image") ||
      /\.(?:png|jpg|jpeg|svg|ico|webp|css|js|woff2?)$/.test(pathname))
  ) {
    return NextResponse.next();
  }

  // 1) مسارات الفحص الآلي ← 404 فوري
  if (BLOCKED_PATTERNS.some((re) => re.test(pathname))) {
    return new NextResponse(null, { status: 404 });
  }

  // 1-ب) مهام الجدولة الدورية (/api/cron/*): تُحمى بـ CRON_SECRET وتعيد 401 بدل التحويل لصفحة الدخول
  if (pathname.startsWith("/api/cron/")) {
    const secret = process.env.CRON_SECRET;
    const ok = Boolean(
      secret && req.headers.get("authorization") === `Bearer ${secret}`,
    );
    return ok
      ? NextResponse.next()
      : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2) حظر الروبوتات مع استثناء مسارات المصادقة والتكاملات البرمجية
  if (!isBotExemptPath(pathname) && isBot(req)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // 3) التحقق من الجلسة وحدود المعدل (مسارات /api/* لا تُحوَّل أبدًا إلى /signin)
  return runAuthHandler(req);
}

export const config = {
  matcher: ["/((?!_next/static|favicon.ico).*)"],
};
