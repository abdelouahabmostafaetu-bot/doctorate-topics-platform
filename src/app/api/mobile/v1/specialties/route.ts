import { prisma } from "@/lib/prisma";
import { mobileJson, mobileOptions } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

// التخصصات التي لها مواضيع منشورة مع عدد مواضيع كل منها
export async function GET() {
  try {
    const [specialties, counts] = await Promise.all([
      prisma.specialty.findMany({
        select: { id: true, name: true, nameAr: true, slug: true },
        orderBy: { nameAr: "asc" },
      }),
      prisma.topic.groupBy({
        by: ["specialtyId"],
        where: { status: "published" },
        _count: { _all: true },
      }),
    ]);
    const countById = new Map(counts.map((c) => [c.specialtyId, c._count._all]));
    const data = specialties
      .map((s) => ({
        name: s.name,
        nameAr: s.nameAr,
        slug: s.slug,
        topicsCount: countById.get(s.id) ?? 0,
      }))
      .filter((s) => s.topicsCount > 0)
      .sort((a, b) => b.topicsCount - a.topicsCount);
    return mobileJson({ data, total: data.length });
  } catch {
    return mobileJson({ error: "تعذر جلب التخصصات حاليًا" }, 503);
  }
}
