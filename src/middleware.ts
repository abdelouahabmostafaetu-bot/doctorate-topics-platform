import NextAuth from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { extractClientIp, slidingWindowLimit } from "@/lib/rate-limit";
import { isPublicReadRequest } from "@/lib/public-access";
import { GATE_COOKIE, isGateCookieValid } from "@/lib/site-gate";

// إعداد آمن للـ Edge (صفر استعلامات قاعدة بيانات)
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

function isPublicStaticBypass(pathname: string): boolean {
  return (
    pathname === "/manifest.webmanifest" ||
    pathname === "/sw.js" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/favicon.ico" ||
    pathname === "/icon" ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/.well-known/") ||
    /\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff|woff2|ttf|otf|eot|css|js|map|webmanifest)$/i.test(
      pathname,
    )
  );
}

function isScraperExemptPath(pathname: string): boolean {
  return (
    pathname.startsWith("/api/mobile/") ||
    pathname.startsWith("/api/auth") ||
    pathname === "/api/presence" ||
    pathname.startsWith("/api/presence/") ||
    pathname.startsWith("/api/mcp") ||
    pathname.startsWith("/api/bot/") ||
    pathname.startsWith("/api/telegram/") ||
    pathname.startsWith("/api/sndl/") ||
    pathname === "/api/feed-announcements" ||
    pathname === "/api/theses/harvest" ||
    pathname === "/api/solutions/moderate"
  );
}

function isAuthMutationTarget(pathname: string): boolean {
  return (
    pathname === "/api/auth" ||
    pathname.startsWith("/api/auth/") ||
    pathname === "/signin" ||
    pathname.startsWith("/signin/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/")
  );
}

function tooMany(retryAfterSec: number): NextResponse {
  return NextResponse.json(
    { error: "Too Many Requests" },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSec) },
    },
  );
}

const authHandler = auth(() => NextResponse.next());

const runAuthHandler = authHandler as unknown as (
  req: NextRequest,
) => Response | Promise<Response>;

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // النطاق الأساسي دون www: تحويل دائم يحفظ المسار والاستعلام (SEO)
  const host = (req.headers.get("host") ?? "").toLowerCase();
  if (host === "www.docmathdz.dev") {
    const url = req.nextUrl.clone();
    url.protocol = "https:";
    url.host = "docmathdz.dev";
    url.port = "";
    return NextResponse.redirect(url, 301);
  }

  // 0) الملفات الثابتة وملف البيان (manifest.webmanifest) وعامل الخدمة والـ SEO تمرّ مباشرة دون مصادقة
  if (isPublicStaticBypass(pathname)) {
    return NextResponse.next();
  }

  // بوابة الموقع: لا دخول إلا بمفتاح سري واحد عند الأدمن (SITE_SECRET_KEY)
  // المستثنى فقط: صفحة البوابة ومسار إرسالها ومهام cron المحمية بسرها الخاص
  if (
    pathname !== "/gate" &&
    pathname !== "/api/gate" &&
    pathname !== "/api/feed-announcements" &&
    !pathname.startsWith("/api/cron/")
  ) {
    const gateOk = await isGateCookieValid(
      req.cookies.get(GATE_COOKIE)?.value,
    );
    if (!gateOk) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "الموقع مغلق" }, { status: 401 });
      }
      const url = req.nextUrl.clone();
      url.pathname = "/gate";
      url.search = "";
      if (pathname !== "/") url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  // 1) مسارات الفحص الآلي ← 404 فوري
  if (BLOCKED_PATTERNS.some((re) => re.test(pathname))) {
    return new NextResponse(null, { status: 404 });
  }

  // 1-ب) مهام الجدولة الدورية (/api/cron/*): تُحمى بـ CRON_SECRET
  if (pathname.startsWith("/api/cron/")) {
    const secret = process.env.CRON_SECRET;
    const ok = Boolean(
      secret && req.headers.get("authorization") === `Bearer ${secret}`,
    );
    return ok
      ? NextResponse.next()
      : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ua = (req.headers.get("user-agent") ?? "").trim();
  const ip = extractClientIp(req.headers);

  // Rule 3 — حظر الطلبات الخالية من User-Agent على جميع مسارات التطبيق والـ API
  // (واجهة الموبايل العامة مستثناة: عملاء التطبيق قد لا يرسلون User-Agent)
  if (!ua && !pathname.startsWith("/api/mobile/")) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  // Rule 1 — حماية مسارات المصادقة: 20 طلب POST / دقيقة لكل IP
  if (req.method === "POST" && isAuthMutationTarget(pathname)) {
    const authGate = slidingWindowLimit(`auth-post:${ip}`, 20, 60_000);
    if (!authGate.allowed) {
      return tooMany(authGate.retryAfterSec);
    }
  }

  // Rule 2 — حماية مسارات PDF: 10 طلبات / دقيقة لكل IP
  if (pathname === "/api/pdf" || pathname.startsWith("/api/pdf/")) {
    const pdfGate = slidingWindowLimit(`pdf:${ip}`, 10, 60_000);
    if (!pdfGate.allowed) {
      return tooMany(pdfGate.retryAfterSec);
    }
  }

  // Rule 3 — حظر أدوات الكشط المعروفة وتقييد الاندفاعات العنيفة (bursts)
  if (!isScraperExemptPath(pathname) && !isPublicReadRequest(pathname, req.method)) {
    if (ua.length < 12 || BOT_UA_PATTERNS.some((re) => re.test(ua))) {
      return new NextResponse("Forbidden", { status: 403 });
    }
  }

  const burstGate = slidingWindowLimit(`burst:${ip}`, 45, 10_000);
  if (!burstGate.allowed) {
    return tooMany(burstGate.retryAfterSec);
  }

  if (pathname.startsWith("/topics")) {
    const topicsGate = slidingWindowLimit(`topics:${ip}`, 60, 60_000);
    if (!topicsGate.allowed) {
      return tooMany(topicsGate.retryAfterSec);
    }
  } else if (pathname.startsWith("/api/")) {
    const apiGate = slidingWindowLimit(`api:${ip}`, 90, 60_000);
    if (!apiGate.allowed) {
      return tooMany(apiGate.retryAfterSec);
    }
  }

  // 3) التحقق من الجلسة والصلاحيات
  return runAuthHandler(req);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|manifest\\.webmanifest|sw\\.js|robots\\.txt|sitemap\\.xml|icon(?:\\.png)?|apple-icon\\.png|opengraph-image\\.png|\\.well-known/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff|woff2|ttf|otf|eot)$).*)",
  ],
};
