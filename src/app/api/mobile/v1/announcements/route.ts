import { NextRequest } from "next/server";
import { newsCol } from "@/lib/dz-news/harvest";
import { mobileJson, mobileOptions } from "@/lib/mobile-api";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return mobileOptions();
}

// إعلانات مسابقات الدكتوراه الظاهرة في صفحة dz-news، حقول عامة فقط
export async function GET(req: NextRequest) {
  const limit = Math.max(1, Math.min(100, Number(req.nextUrl.searchParams.get("limit")) || 30));
  try {
    const col = await newsCol();
    const items = await col
      .find({ hidden: false })
      .sort({ firstSeenAt: -1 })
      .limit(limit)
      .toArray();
    const data = items.map((n) => ({
      id: String(n._id),
      title: n.title,
      university: n.university,
      wilaya: n.wilaya ?? null,
      publishedAt: n.publishedAt,
      deadline: n.deadline,
      registrationStart: n.registrationStart ?? null,
      registrationEnd: n.registrationEnd ?? null,
      examDate: n.examDate ?? null,
      registration: n.registration,
      mathSpecific: n.mathSpecific,
      specialties: n.specialties ?? [],
      summaryText: n.summaryText ?? null,
      sourceUrl: n.sourceUrl,
      registrationUrl: n.registrationUrl ?? null,
      pdfUrls: n.pdfUrls ?? [],
      url: `https://docmathdz.dev/dz-news/${String(n._id)}`,
    }));
    return mobileJson({ data, total: data.length });
  } catch {
    return mobileJson({ error: "تعذر جلب الإعلانات حاليًا" }, 503);
  }
}
