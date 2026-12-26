import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-500.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "@fontsource/ibm-plex-sans-arabic/latin-400.css";
import "@fontsource/ibm-plex-sans-arabic/latin-500.css";
import "@fontsource/ibm-plex-sans-arabic/latin-600.css";
import "@fontsource/ibm-plex-sans-arabic/latin-700.css";
import "@fontsource-variable/stix-two-text/wght.css";
import "@fontsource-variable/stix-two-text/wght-italic.css";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri/arabic-700.css";
import "@fontsource/amiri/arabic-400-italic.css";
import "@fontsource/amiri/arabic-700-italic.css";
import "@fontsource/amiri/latin-400.css";
import "@fontsource/amiri/latin-700.css";
import "@fontsource/amiri/latin-400-italic.css";
import "@fontsource/amiri/latin-700-italic.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SwCleanup } from "@/components/sw-cleanup";
import { SiteAnalytics } from "@/components/analytics/site-analytics";
import { AmplitudeAnalytics } from "@/components/analytics/amplitude-analytics";
import { PresenceHeartbeat } from "@/components/presence/presence-heartbeat";
import { SiteNotices } from "@/components/site-notices";
import { SupportNotice } from "@/components/support-notice";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  metadataBase: new URL("https://docmathdz.dev"),
  title: {
    default: "مواضيع مسابقات دكتوراه الرياضيات في الجزائر | DocMath DZ",
    template: "%s | DocMath DZ",
  },
  description:
    "أرشيف مجاني لمواضيع مسابقات الالتحاق بالدكتوراه في الرياضيات بالجزائر — نصوص التمارين كاملة بعرض رياضي واضح، مصنّفة حسب الجامعة والسنة والتخصص، مع بحث متقدم.",
  keywords: [
    "مواضيع دكتوراه الرياضيات",
    "مسابقة دكتوراه الجزائر",
    "دكتوراه LMD رياضيات",
    "مواضيع مسابقات الدكتوراه",
    "concours doctorat mathématiques Algérie",
    "sujets concours doctorat maths",
    "doctorat LMD mathématiques",
  ],
  openGraph: {
    type: "website",
    locale: "ar_DZ",
    url: "https://docmathdz.dev",
    siteName: "DocMath DZ",
    title: "مواضيع مسابقات دكتوراه الرياضيات في الجزائر",
    description:
      "أرشيف مجاني لمواضيع مسابقات الدكتوراه في الرياضيات — كل الجامعات والسنوات والتخصصات",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", sizes: "256x256", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#191919",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const privateMode = process.env.PRIVATE_SITE_MODE === "true";
  const session = await auth();
  const sessionUser = session?.user;
  const isAuthenticated = Boolean(sessionUser?.id && !sessionUser?.blocked);
  const privateOwner =
    privateMode &&
    Boolean(process.env.PRIVATE_ACCESS_EPOCH) &&
    Boolean(process.env.PRIVATE_ADMIN_EMAIL) &&
    Boolean(sessionUser) &&
    sessionUser?.email?.toLowerCase() ===
      process.env.PRIVATE_ADMIN_EMAIL?.toLowerCase() &&
    sessionUser?.role === "SUPER_ADMIN" &&
    !sessionUser?.blocked &&
    sessionUser?.privateAccessEpoch === process.env.PRIVATE_ACCESS_EPOCH;
  const showNavigation = !privateMode || privateOwner;
  let hasCopiedCcp = false;
  if (showNavigation && isAuthenticated && sessionUser?.id) {
    const copied = await prisma.ccpCopyEvent
      .findFirst({
        where: { userId: sessionUser.id },
        select: { id: true },
      })
      .catch(() => null);
    hasCopiedCcp = Boolean(copied);
  }

  return (
    <html lang="ar" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4329420251499440"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        {showNavigation && <Header />}
        {showNavigation && <SiteNotices />}
        <main className="flex-1">{children}</main>
        {showNavigation && <Footer />}
        {showNavigation && <SupportNotice suppressed={hasCopiedCcp} />}
        <SwCleanup />
        {showNavigation && !privateMode && <SiteAnalytics />}
        {showNavigation && !privateMode && <AmplitudeAnalytics />}
        {showNavigation && isAuthenticated && (
          <PresenceHeartbeat authenticated={isAuthenticated} />
        )}
      </body>
    </html>
  );
}
