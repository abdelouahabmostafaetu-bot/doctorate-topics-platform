import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { COUNTRIES } from "@/lib/countries";
import { WORLD_COMPETITIONS } from "@/data/world-competitions";

export const revalidate = 3600;

const BASE = "https://docmathdz.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/search`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/competitions`, changeFrequency: "weekly", priority: 0.85 },
    ...WORLD_COMPETITIONS.flatMap((competition) => [
      {
        url: `${BASE}/competitions/${competition.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.75,
      },
      ...competition.editions
        .filter((edition) => edition.published)
        .map((edition) => ({
          url: `${BASE}/competitions/${competition.slug}/${edition.year}`,
          changeFrequency: "monthly" as const,
          priority: 0.7,
        })),
    ]),
    { url: `${BASE}/informatique`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/informatique/topics`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/informatique/universities`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/world`, changeFrequency: "daily", priority: 0.8 },
    ...COUNTRIES.map((country) => ({
      url: `${BASE}/world/${country.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    { url: `${BASE}/universities`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/dz-news`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/opportunities`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/library`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/theses`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/guide/success-stories`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE}/contributors`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE}/latex-guide`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: "https://docmathdz.dev/privacy-policy", changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE}/coffee`, changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const [topics, universities] = await Promise.all([
      prisma.topic.findMany({
        where: { status: "published" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.university.findMany({ select: { slug: true } }),
    ]);

    const topicPages: MetadataRoute.Sitemap = topics.map((topic) => ({
      url: `${BASE}/topics/${topic.slug}`,
      lastModified: topic.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    const universityPages: MetadataRoute.Sitemap = universities.map((university) => ({
      url: `${BASE}/universities/${university.slug}`,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

    return [...staticPages, ...universityPages, ...topicPages];
  } catch {
    return staticPages;
  }
}
