import path from "node:path";
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

// مسارات تحتاج ثنائيات Chromium/Canvas وقت التشغيل (توليد PDF وصور المشاركة وجلسة SNDL)
const chromiumFiles = [
  "./node_modules/@sparticuz/chromium/bin/**",
  "./node_modules/@napi-rs/canvas/**",
  "./node_modules/@napi-rs/canvas-linux-x64-gnu/**",
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  // Appwrite Sites يكتشف مخرجات standalone تلقائيًا ويشغّلها — يقلّص حزمة النشر بشكل كبير
  output: "standalone",
  // تثبيت جذر التتبع على مجلد المشروع حتى لا تُبنى مخرجات standalone داخل مسار متداخل
  outputFileTracingRoot: path.join(import.meta.dirname),
  // الفحوص تُدار محليًا/في CI عبر npm run check بدل إبطاء بناء النشر
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  serverExternalPackages: ["puppeteer-core", "@sparticuz/chromium", "@napi-rs/canvas", "pdfjs-dist"],
  outputFileTracingIncludes: {
    // محرك Prisma (MongoDB) يُقرأ وقت التشغيل وقد يفوته التتبع التلقائي في وضع standalone
    "/**": ["./node_modules/.prisma/client/**"],
    "/api/bot/pdf": chromiumFiles,
    "/api/bot/count": chromiumFiles,
    "/api/admin/social-image": chromiumFiles,
    "/api/sndl/diag": chromiumFiles,
  },
  outputFileTracingExcludes: {
    "/**": [
      // Appwrite open-runtimes ينقل ./public إلى .next/standalone/public تلقائيًا —
      // منع التتبع من إنشاء المجلد مسبقًا يتجنّب تعارض «Directory not empty»
      "./public/**/*",
      "public/**/*",
      "./scripts/**",
      "./docs/**",
      "./**/*.md",
      "./.git/**",
      "./node_modules/@napi-rs/canvas-darwin-*/**",
      "./node_modules/@napi-rs/canvas-win32-*/**",
      "./node_modules/@napi-rs/canvas-linux-arm64-*/**",
      "./node_modules/@napi-rs/canvas-linux-x64-musl/**",
      "./node_modules/@next/swc-darwin-*/**",
      "./node_modules/@next/swc-win32-*/**",
      "./node_modules/@next/swc-linux-arm64-*/**",
      // TypeScript يُسحب عبر اعتماد اختياري لـ @prisma/client ولا حاجة له وقت التشغيل
      "./node_modules/typescript/**",
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: "15mb" },
    optimizePackageImports: [
      "lucide-react",
      "react-instantsearch",
      "react-markdown",
      "katex",
    ],
  },
  async rewrites() {
    return [
      // Google يطلب /favicon.ico أولًا: قدّم أيقونة الموقع نفسها بدل 404
      { source: "/favicon.ico", destination: "/icon.png" },
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/:path(icon.png|apple-icon.png|opengraph-image.png|auth-logo-light.webp|auth-logo-dark.webp)", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};
export default nextConfig;
