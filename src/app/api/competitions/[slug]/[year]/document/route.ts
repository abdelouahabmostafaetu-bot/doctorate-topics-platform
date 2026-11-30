import { NextResponse, type NextRequest } from "next/server";
import { withEgmoArchiveEdition } from "@/data/egmo-archive";
import { isKnownCompetitionPdf, fetchKnownCompetitionPdf } from "@/lib/competition-source-pdf";
import { getCompetitionEdition } from "@/data/world-competitions";
import { resolveCompetitionAssets } from "@/lib/competition-archive";
import { competitionAssetId, mayCacheCompetitionAsset } from "@/lib/competition-pdf";
import { fetchEgmo2026Pdf, isEgmo2026Pdf } from "@/lib/egmo-2026-pdf";
import { getOfficialTransferDocument } from "@/lib/topic-document";
import { cachedTopicPdf } from "@/lib/topic-pdf-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string; year: string }> }) {
  const { slug, year } = await params;
  const id = request.nextUrl.searchParams.get("asset") ?? "";
  if (!/^\d{4}$/.test(year) || !/^[a-f0-9]{64}$/.test(id)) return new NextResponse(null, { status: 404 });
  const data = getCompetitionEdition(slug, Number(year));
  if (!data) return new NextResponse(null, { status: 404 });
  const edition = withEgmoArchiveEdition(data.competition, data.edition);
  if (edition.mirrorPolicy === "link-only") return new NextResponse(null, { status: 404 });
  const assets = await resolveCompetitionAssets(data.competition, edition);
  const asset = assets.find((item) => competitionAssetId(item.url) === id);
  if (!asset || !mayCacheCompetitionAsset(edition, asset)) return new NextResponse(null, { status: 404 });
  const official = getOfficialTransferDocument({ source: asset.url, files: [] });
  const range = request.headers.get("range");
  if (range && !/^bytes=\d+-\d*$/.test(range)) return new NextResponse(null, { status: 416 });
  if (!official && !isEgmo2026Pdf(slug, Number(year), asset) && !isKnownCompetitionPdf(edition, asset)) return new NextResponse(null, { status: 404 });
  const cached = official ? await cachedTopicPdf(official, range) : null;
  const document = cached ?? (isEgmo2026Pdf(slug, Number(year), asset) ? await fetchEgmo2026Pdf(asset, range) : await fetchKnownCompetitionPdf(edition, asset, range));
  if (!document?.body) return NextResponse.json({ error: "تعذر تحميل الملف، جرّب المصدر الرسمي." }, { status: 503 });
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  for (const name of ["content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
    const value = document.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new NextResponse(document.body as unknown as BodyInit, { status: document.status, headers });
}
