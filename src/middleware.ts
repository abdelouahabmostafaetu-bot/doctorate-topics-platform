import NextAuth from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { extractClientIp, slidingWindowLimit } from "@/lib/rate-limit";
import { isPublicReadRequest } from "@/lib/public-access";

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
    pathname === "/api/feed-topics" ||
    pathname === "/api/topics/official-papers" ||
    pathname.startsWith("/api/premium/agent/") ||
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

// محركات البحث الشرعية: لا تُحجب ولا تُقيَّد بمعدل الاندفاع على الصفحات العامة
const SEARCH_CRAWLER_UA =
  /googlebot|bingbot|duckduckbot|yandexbot|baiduspider|applebot|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot/i;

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

  // أرشفة Muse دون متصفح: مفتاح التغذية الصحيح يتجاوز حدود المعدل
  // لصفحات المواضيع وصور الأوراق الرسمية فقط.
  const feedKey = process.env.FEED_INGEST_KEY;
  if (
    feedKey &&
    req.headers.get("x-feed-key") === feedKey &&
    (pathname.startsWith("/topics") ||
      pathname.startsWith("/api/topics/official-assets/"))
  ) {
    return NextResponse.next();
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

  const isSearchCrawler = SEARCH_CRAWLER_UA.test(ua);
  const publicRead = isPublicReadRequest(pathname, req.method);

  if (!(isSearchCrawler && publicRead)) {
    const burstGate = slidingWindowLimit(`burst:${ip}`, 45, 10_000);
    if (!burstGate.allowed) {
      return tooMany(burstGate.retryAfterSec);
    }
  }

  if (pathname.startsWith("/topics") && !isSearchCrawler) {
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

  // 3) الصفحات العامة للقراءة فقط مفتوحة للزوار ومحركات البحث (SEO):
  // دون هذا كانت كل صفحة تحوّل الزائر إلى /signin فلا تُفهرس أبدًا.
  // لا يشمل ذلك أي API أو صفحة إدارة أو وضع الموقع الخاص.
  if (publicRead && process.env.PRIVATE_SITE_MODE !== "true") {
    return NextResponse.next();
  }

  // 4) التحقق من الجلسة والصلاحيات
  return runAuthHandler(req);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|manifest\\.webmanifest|sw\\.js|robots\\.txt|sitemap\\.xml|icon(?:\\.png)?|apple-icon\\.png|opengraph-image\\.png|\\.well-known/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff|woff2|ttf|otf|eot)$).*)",
  ],
};
