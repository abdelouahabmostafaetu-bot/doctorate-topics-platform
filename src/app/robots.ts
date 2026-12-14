import type { MetadataRoute } from "next";

// توجيهات محركات البحث
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/notes",
          "/api/",
          "/account",
          "/signin",
          "/signup",
          "/download/",
          "/informatique",
        ],
      },
    ],
    sitemap: "https://docmathdz.dev/sitemap.xml",
  };
}
