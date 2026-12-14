import { prisma } from "@/lib/prisma";
import { mobileJson, mobileOptions } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

// ملخص قسم محاضرات الماستر: أعداد عامة وجامعات لها محاضرات
export async function GET() {
  try {
    const [resourcesCount, modulesCount, lectureSpecialties] = await Promise.all([
      prisma.lectureResource.count(),
      prisma.module.count(),
      prisma.lectureSpecialty.findMany({
        where: { level: { in: ["M1", "M2"] } },
        select: {
          name: true,
          slug: true,
          level: true,
          university: { select: { name: true, nameAr: true, slug: true, logoUrl: true } },
        },
        orderBy: [{ university: { nameAr: "asc" } }, { level: "asc" }],
      }),
    ]);

    const byUniversity = new Map<
      string,
      {
        name: string;
        nameAr: string;
        slug: string;
        logoUrl: string | null;
        specialties: Array<{ name: string; slug: string; level: string }>;
        url: string;
      }
    >();
    for (const s of lectureSpecialties) {
      const key = s.university.slug;
      if (!byUniversity.has(key)) {
        byUniversity.set(key, {
          ...s.university,
          specialties: [],
          url: `https://docmathdz.dev/lectures/${s.university.slug}`,
        });
      }
      byUniversity.get(key)!.specialties.push({ name: s.name, slug: s.slug, level: s.level });
    }

    return mobileJson({
      data: {
        resourcesCount,
        modulesCount,
        universities: [...byUniversity.values()],
      },
    });
  } catch {
    return mobileJson({ error: "تعذر جلب ملخص المحاضرات حاليًا" }, 503);
  }
}
