import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { mobileJson, mobileOptions } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

// تفاصيل موضوع منشور واحد مع تمارينه وحلولها كما هي مخزنة
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  try {
    const topic = await prisma.topic.findFirst({
      where: { slug, status: "published" },
      select: {
        slug: true,
        title: true,
        examType: true,
        year: true,
        examNumber: true,
        coefficient: true,
        durationMinutes: true,
        examDate: true,
        source: true,
        university: { select: { name: true, nameAr: true, slug: true, city: true, logoUrl: true } },
        specialty: { select: { name: true, nameAr: true, slug: true } },
        problems: true,
        files: true,
      },
    });
    if (!topic) {
      return mobileJson({ error: "الموضوع غير موجود" }, 404);
    }
    return mobileJson({
      data: {
        ...topic,
        problemsCount: topic.problems.length,
        solutionsCount: topic.problems.filter((p) => p.hasSolution).length,
        url: `https://docmathdz.dev/topics/${topic.slug}`,
      },
    });
  } catch {
    return mobileJson({ error: "تعذر جلب الموضوع حاليًا" }, 503);
  }
}
