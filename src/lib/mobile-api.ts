// واجهة بيانات الموبايل العامة للقراءة فقط — /api/mobile/v1/*
// محتوى منشور فقط، بلا مصادقة، بلا كتابة، وبلا حقول خاصة.
import { NextResponse } from "next/server";

export const MOBILE_CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
  "Access-Control-Max-Age": "86400",
};

const CACHE_HEADERS: Record<string, string> = {
  // كاش قصير على الحافة مع إعادة تحقق في الخلفية: يخفف الحمل ويبقي البيانات حديثة
  "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
};

export function mobileJson(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: { ...MOBILE_CORS_HEADERS, ...CACHE_HEADERS },
  });
}

export function mobileOptions(): NextResponse {
  return new NextResponse(null, { status: 204, headers: MOBILE_CORS_HEADERS });
}

export function parsePagination(params: URLSearchParams): { page: number; limit: number; skip: number } {
  const page = Math.max(1, Math.min(1000, Number(params.get("page")) || 1));
  const limit = Math.max(1, Math.min(50, Number(params.get("limit")) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

type TopicSummarySource = {
  slug: string;
  title: string;
  examType: string;
  year: number;
  examNumber: number | null;
  durationMinutes: number | null;
  university: { name: string; nameAr: string; slug: string; city: string | null; logoUrl: string | null };
  specialty: { name: string; nameAr: string; slug: string };
  problems: Array<{ hasSolution: boolean }>;
};

export function topicSummary(t: TopicSummarySource) {
  return {
    slug: t.slug,
    title: t.title,
    examType: t.examType,
    year: t.year,
    examNumber: t.examNumber,
    durationMinutes: t.durationMinutes,
    university: t.university,
    specialty: t.specialty,
    problemsCount: t.problems.length,
    solutionsCount: t.problems.filter((p) => p.hasSolution).length,
    hasSolution: t.problems.some((p) => p.hasSolution),
    url: `https://docmathdz.dev/topics/${t.slug}`,
  };
}

export const topicSummarySelect = {
  slug: true,
  title: true,
  examType: true,
  year: true,
  examNumber: true,
  durationMinutes: true,
  university: { select: { name: true, nameAr: true, slug: true, city: true, logoUrl: true } },
  specialty: { select: { name: true, nameAr: true, slug: true } },
  problems: { select: { hasSolution: true } },
} as const;
