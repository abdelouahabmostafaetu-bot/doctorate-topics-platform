import { prisma } from "@/lib/prisma";
import { mobileJson, mobileOptions } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

// الجامعات التي لها مواضيع منشورة مع عدد مواضيع كل منها
export async function GET() {
  try {
    const [universities, counts] = await Promise.all([
      prisma.university.findMany({
        select: { id: true, name: true, nameAr: true, slug: true, city: true, logoUrl: true },
        orderBy: { nameAr: "asc" },
      }),
      prisma.topic.groupBy({
        by: ["universityId"],
        where: { status: "published" },
        _count: { _all: true },
      }),
    ]);
    const countById = new Map(counts.map((c) => [c.universityId, c._count._all]));
    const data = universities
      .map((u) => ({
        name: u.name,
        nameAr: u.nameAr,
        slug: u.slug,
        city: u.city,
        logoUrl: u.logoUrl,
        topicsCount: countById.get(u.id) ?? 0,
      }))
      .filter((u) => u.topicsCount > 0)
      .sort((a, b) => b.topicsCount - a.topicsCount);
    return mobileJson({ data, total: data.length });
  } catch {
    return mobileJson({ error: "تعذر جلب الجامعات حاليًا" }, 503);
  }
}
