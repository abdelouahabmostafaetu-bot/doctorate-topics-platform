import { NextResponse, type NextRequest } from "next/server";
import { getCompetitionEdition } from "@/data/world-competitions";
import { resolveCompetitionAssets } from "@/lib/competition-archive";
import { competitionAssetId, mayCacheCompetitionAsset } from "@/lib/competition-pdf";
import { getOfficialTransferDocument } from "@/lib/topic-document";
import { cachedTopicPdf } from "@/lib/topic-pdf-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string; year: string }> }) {
  const { slug, year } = await params;
  const id = request.nextUrl.searchParams.get("asset") ?? "";
  if (!/^\d{4}$/.test(year) || !/^[a-f0-9]{64}$/.test(id)) return new NextResponse(null, { status: 404 });
  const data = getCompetitionEdition(slug, Number(year));
  if (!data || data.edition.mirrorPolicy === "link-only") return new NextResponse(null, { status: 404 });
  const assets = await resolveCompetitionAssets(data.competition, data.edition);
  const asset = assets.find((item) => competitionAssetId(item.url) === id);
  if (!asset || !mayCacheCompetitionAsset(data.edition, asset)) return new NextResponse(null, { status: 404 });
  const official = getOfficialTransferDocument({ source: asset.url, files: [] });
  if (!official) return new NextResponse(null, { status: 404 });
  const range = request.headers.get("range");
  if (range && !/^bytes=\d+-\d*$/.test(range)) return new NextResponse(null, { status: 416 });
  const cached = await cachedTopicPdf(official, range);
  if (!cached?.body) return NextResponse.json({ error: "تعذر تحميل الملف، جرّب المصدر الرسمي." }, { status: 503 });
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  for (const name of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
    const value = cached.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new NextResponse(cached.body as unknown as BodyInit, { status: cached.status, headers });
}
