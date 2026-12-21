import type { NextAuthConfig } from "next-auth";
import { NextResponse } from "next/server";
import Google from "next-auth/providers/google";
import { PREMIUM_ENABLED } from "@/lib/premium-flag";

function sanitizeAuthEnvUrl(key: "AUTH_URL" | "NEXTAUTH_URL") {
  const raw = process.env[key];
  if (!raw) return;
  const cleaned = raw.trim().replace(/^['"]|['"]$/g, "");
  if (!cleaned) {
    delete process.env[key];
    return;
  }
  try {
    const normalized = /^https?:\/\//i.test(cleaned)
      ? cleaned
      : `https://${cleaned}`;
    new URL(normalized);
    if (normalized !== raw) {
      process.env[key] = normalized;
    }
  } catch {
    delete process.env[key];
  }
}

try {
  sanitizeAuthEnvUrl("AUTH_URL");
  sanitizeAuthEnvUrl("NEXTAUTH_URL");
} catch {
  // البيئة قد تكون مجمّدة في بعض محركات Edge
}

// صفحات حساسة لا يفتحها إلا المدير الأعلى، حتى عند إدخال الرابط مباشرة.
const SUPER_ADMIN_ONLY_PATHS = [
  "/admin/topics/new",
  "/admin/coffee",
  "/admin/duplicates",
  "/admin/contributions",
  "/admin/reports",
  "/admin/monitoring",
  "/admin/status",
  "/admin/changelog",
  "/admin/library",
  "/admin/universities",
] as const;

const ADMIN_ONLY_PATHS = ["/university-exams", "/notes"] as const;

// أقسام Premium فقط: الحساب المجاني يُحوَّل إلى /upgrade
const PREMIUM_ONLY_PATHS = [
  "/competitions",
  "/world",
  "/theses",
  "/international-theses",
  "/dz-news",
  "/review",
] as const;

const PREMIUM_ONLY_API_PREFIXES = [
  "/api/library/download/",
  "/api/theses/pdf",
  "/api/theses/search/",
] as const;

function isPremiumOnlyPath(pathname: string) {
  return PREMIUM_ONLY_PATHS.some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  );
}

function isSuperAdminOnlyPath(pathname: string) {
  return SUPER_ADMIN_ONLY_PATHS.some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  );
}

function isPublicPagePath(pathname: string) {
  return (
    pathname === "/signin" ||
    pathname.startsWith("/signin/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/") ||
    pathname === "/verify" ||
    pathname.startsWith("/verify/") ||
    pathname === "/privacy" ||
    pathname === "/privacy-policy"
  );
}

// مسارات API تدير مصادقتها ذاتيًا (أو تعيد 204 للزوار مثل /api/presence)
function isSelfHandledApiPath(pathname: string) {
  return (
    pathname === "/api/feed-announcements" ||
    pathname === "/api/feed-topics" ||
    pathname === "/api/topics/official-papers" ||
    pathname.startsWith("/api/premium/agent/") ||
    pathname === "/api/auth" ||
    pathname.startsWith("/api/auth/") ||
    pathname === "/api/site-analytics" ||
    pathname === "/api/presence" ||
    pathname.startsWith("/api/presence/") ||
    pathname === "/api/tips" ||
    pathname.startsWith("/api/tips/") ||
    pathname === "/api/logo" ||
    pathname.startsWith("/api/logo/") ||
    pathname === "/api/mcp" ||
    pathname.startsWith("/api/mcp/") ||
    pathname.startsWith("/api/bot/") ||
    pathname.startsWith("/api/telegram/") ||
    pathname.startsWith("/api/sndl/") ||
    pathname.startsWith("/api/cron/") ||
    pathname === "/api/theses/harvest" ||
    pathname === "/api/solutions/moderate" ||
    pathname === "/api/courses/apply" ||
    pathname.startsWith("/api/mobile/") ||
    pathname.startsWith("/api/topics/")
  );
}

const googleClientId = (
  process.env.AUTH_GOOGLE_ID ||
  process.env.GOOGLE_CLIENT_ID ||
  ""
).trim();
const googleClientSecret = (
  process.env.AUTH_GOOGLE_SECRET ||
  process.env.GOOGLE_CLIENT_SECRET ||
  ""
).trim();
const authSecret = (
  process.env.AUTH_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  ""
).trim();

// إعداد آمن للـ Edge (صفر استعلامات قاعدة بيانات) — يُستخدم في middleware وأيضًا داخل auth.ts
export const authConfig = {
  trustHost: true,
  basePath: "/api/auth",
  ...(authSecret ? { secret: authSecret } : {}),
  pages: {
    signIn: "/signin",
  },
  providers: [
    Google({
      ...(googleClientId ? { clientId: googleClientId } : {}),
      ...(googleClientSecret ? { clientSecret: googleClientSecret } : {}),
      allowDangerousEmailAccountLinking: true,
      profile(profile) {
        const email = typeof profile.email === "string" ? profile.email.trim() : "";
        const fallbackName = email ? email.split("@")[0] : "مستخدم";
        return {
          id: profile.sub,
          name: profile.name?.trim() || fallbackName,
          email,
          image: profile.picture,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role =
          (user as { role?: "USER" | "ADMIN" | "SUPER_ADMIN" }).role ?? "USER";
        token.isPremium = Boolean(
          (user as { isPremium?: boolean }).isPremium,
        );
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role =
          (token.role as "USER" | "ADMIN" | "SUPER_ADMIN") ?? "USER";
        session.user.blocked = Boolean(token.blocked);
        session.user.isPremium = Boolean(token.isPremium);
        session.user.privateAccessEpoch =
          typeof token.privateAccessEpoch === "string"
            ? token.privateAccessEpoch
            : undefined;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const pathname = nextUrl.pathname;
      // Premium معلّق: صفحاته وواجهاته غير نشطة، وبقية الموقع مفتوح.
      if (!PREMIUM_ENABLED) {
        if (pathname === "/upgrade" || pathname.startsWith("/upgrade/") || pathname === "/admin/premium" || pathname.startsWith("/admin/premium/")) {
          return NextResponse.redirect(new URL("/", nextUrl));
        }
        if (pathname.startsWith("/api/premium/")) {
          return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
      }
      const isLoggedIn = Boolean(auth?.user?.id);
      const role = auth?.user?.role;

      // وضع الموقع الخاص (ثنائي العوامل للمالك فقط)
      if (process.env.PRIVATE_SITE_MODE === "true") {
        if (
          pathname === "/private/signin" ||
          pathname === "/private/closed" ||
          pathname === "/private/contact" ||
          pathname.startsWith("/api/auth/") ||
          pathname === "/api/mcp"
        ) {
          return true;
        }
        const epoch = process.env.PRIVATE_ACCESS_EPOCH;
        const owner = process.env.PRIVATE_ADMIN_EMAIL?.toLowerCase();
        const isOwnerAuthorized = Boolean(
          epoch &&
            owner &&
            auth?.user?.email?.toLowerCase() === owner &&
            auth.user.role === "SUPER_ADMIN" &&
            !auth.user.blocked &&
            auth.user.privateAccessEpoch === epoch,
        );
        if (!isOwnerAuthorized) {
          if (pathname.startsWith("/api/")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
          }
          return NextResponse.redirect(new URL("/private/closed", nextUrl));
        }
        return true;
      }

      // مسارات API لا تُحوَّل أبدًا إلى /signin — تعيد رموز HTTP مباشرة أو تعالج نفسها
      if (pathname.startsWith("/api/")) {
        if (isSelfHandledApiPath(pathname)) {
          return true;
        }
        if (auth?.user?.blocked) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        if (!isLoggedIn) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        if (
          (pathname.startsWith("/api/admin/") ||
            pathname === "/api/notebooks" ||
            pathname.startsWith("/api/notebooks/")) &&
          role !== "ADMIN" &&
          role !== "SUPER_ADMIN"
        ) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
        if (
          PREMIUM_ENABLED &&
          PREMIUM_ONLY_API_PREFIXES.some((p) => pathname.startsWith(p)) &&
          !auth?.user?.isPremium &&
          role !== "ADMIN" &&
          role !== "SUPER_ADMIN"
        ) {
          if (pathname.startsWith("/api/library/download/")) {
            return NextResponse.redirect(new URL("/upgrade?from=library", nextUrl));
          }
          return NextResponse.json(
            { error: "Premium required", upgrade: "/upgrade" },
            { status: 403 },
          );
        }
        return true;
      }

      // المستخدم المحظور يُمنع من كل الصفحات ما عدا صفحة الدخول
      if (auth?.user?.blocked && !pathname.startsWith("/signin")) {
        const blockedUrl = new URL("/signin", nextUrl);
        blockedUrl.searchParams.set("reason", "blocked");
        return NextResponse.redirect(blockedUrl);
      }

      // تسجيل الدخول أو إنشاء حساب إجباري لتصفح جميع صفحات الموقع (عدا صفحات الدخول والتسجيل والتحقق والخصوصية).
      if (!isLoggedIn && !isPublicPagePath(pathname)) {
        const callbackUrl = `${pathname}${nextUrl.search}`;
        const signInUrl = new URL("/signin", nextUrl);
        signInUrl.searchParams.set("callbackUrl", callbackUrl);
        signInUrl.searchParams.set("reason", "auth-required");
        return NextResponse.redirect(signInUrl);
      }

      if (
        PREMIUM_ENABLED &&
        isPremiumOnlyPath(pathname) &&
        !auth?.user?.isPremium &&
        role !== "ADMIN" &&
        role !== "SUPER_ADMIN"
      ) {
        const upgradeUrl = new URL("/upgrade", nextUrl);
        upgradeUrl.searchParams.set("from", pathname);
        return NextResponse.redirect(upgradeUrl);
      }

      if (pathname.startsWith("/admin")) {
        if (!isLoggedIn || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
          return NextResponse.redirect(new URL("/", nextUrl));
        }
        if (isSuperAdminOnlyPath(pathname) && role !== "SUPER_ADMIN") {
          return NextResponse.redirect(new URL("/admin", nextUrl));
        }
      }

      if (
        ADMIN_ONLY_PATHS.some(
          (base) => pathname === base || pathname.startsWith(`${base}/`),
        ) &&
        role !== "ADMIN" &&
        role !== "SUPER_ADMIN"
      ) {
        return NextResponse.redirect(new URL("/", nextUrl));
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
