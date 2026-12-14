import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  mobileJson,
  mobileOptions,
  parsePagination,
  topicSummary,
  topicSummarySelect,
} from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

// قائمة المواضيع المنشورة مع بحث وفلاتر وترقيم صفحات
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const q = (params.get("q") || "").trim().slice(0, 120);
  const university = (params.get("university") || "").trim();
  const specialty = (params.get("specialty") || "").trim();
  const examType = (params.get("examType") || "").trim();
  const yearRaw = Number(params.get("year"));
  const year = Number.isInteger(yearRaw) && yearRaw >= 1950 && yearRaw <= 2100 ? yearRaw : undefined;
  const { page, limit, skip } = parsePagination(params);

  const where: Record<string, unknown> = { status: "published" };
  if (year) where.year = year;
  if (university) where.university = { slug: university };
  if (specialty) where.specialty = { slug: specialty };
  if (examType === "general" || examType === "specialty") {
    where.examType = examType;
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { university: { name: { contains: q, mode: "insensitive" } } },
      { university: { nameAr: { contains: q } } },
      { specialty: { name: { contains: q, mode: "insensitive" } } },
      { specialty: { nameAr: { contains: q } } },
    ];
  }

  try {
    const [total, topics] = await Promise.all([
      prisma.topic.count({ where: where as never }),
      prisma.topic.findMany({
        where: where as never,
        select: topicSummarySelect,
        orderBy: [{ year: "desc" }, { examNumber: "asc" }, { slug: "asc" }],
        skip,
        take: limit,
      }),
    ]);
    return mobileJson({
      data: topics.map(topicSummary),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch {
    return mobileJson({ error: "تعذر جلب المواضيع حاليًا" }, 503);
  }
}
