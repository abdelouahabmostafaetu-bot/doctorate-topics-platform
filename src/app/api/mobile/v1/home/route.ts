import { prisma } from "@/lib/prisma";
import { newsCol } from "@/lib/dz-news/harvest";
import { mobileJson, mobileOptions, topicSummary, topicSummarySelect } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

// بيانات الشاشة الرئيسية: إحصاءات وأحدث المواضيع وأقرب الإعلانات
export async function GET() {
  try {
    const [topicsCount, universityGroups, specialtyGroups, latestTopics] = await Promise.all([
      prisma.topic.count({ where: { status: "published" } }),
      prisma.topic.groupBy({ by: ["universityId"], where: { status: "published" } }),
      prisma.topic.groupBy({ by: ["specialtyId"], where: { status: "published" } }),
      prisma.topic.findMany({
        where: { status: "published" },
        select: topicSummarySelect,
        orderBy: [{ year: "desc" }, { examNumber: "asc" }, { slug: "asc" }],
        take: 10,
      }),
    ]);

    let problemsCount: number | null = null;
    try {
      const rows = (await prisma.topic.aggregateRaw({
        pipeline: [
          { $match: { status: "published" } },
          { $group: { _id: null, total: { $sum: { $size: "$problems" } } } },
        ],
      })) as unknown as Array<{ total?: number }>;
      problemsCount = rows[0]?.total ?? null;
    } catch {
      problemsCount = null;
    }

    let announcements: Array<Record<string, unknown>> = [];
    try {
      const col = await newsCol();
      const items = await col.find({ hidden: false }).sort({ firstSeenAt: -1 }).limit(5).toArray();
      announcements = items.map((n) => ({
        id: String(n._id),
        title: n.title,
        university: n.university,
        publishedAt: n.publishedAt,
        deadline: n.deadline,
        examDate: n.examDate ?? null,
        url: `https://docmathdz.dev/dz-news/${String(n._id)}`,
      }));
    } catch {
      announcements = [];
    }

    return mobileJson({
      data: {
        stats: {
          topicsCount,
          universitiesCount: universityGroups.length,
          specialtiesCount: specialtyGroups.length,
          problemsCount,
        },
        latestTopics: latestTopics.map(topicSummary),
        announcements,
      },
    });
  } catch {
    return mobileJson({ error: "تعذر جلب بيانات الرئيسية حاليًا" }, 503);
  }
}
