import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { internationalCol } from "@/lib/international-theses/db";
import { safeUrl } from "@/lib/international-theses/normalize";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    const url = new URL("/signin", req.url);
    url.searchParams.set("callbackUrl", `${req.nextUrl.pathname}${req.nextUrl.search}`);
    return NextResponse.redirect(url);
  }
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id || id.length > 500) return new NextResponse("missing id", { status: 400 });
  const col = await internationalCol();
  const doc = await col.findOne({ _id: id, visible: true, degree: "master" });
  const pdf = doc ? safeUrl(doc.pdfUrl) : null;
  if (!doc || !pdf) return new NextResponse("not found", { status: 404 });
  const upstream = await fetch(pdf, { headers: { "user-agent": "DocMathDZ/1.0 (+https://docmathdz.dev)" }, redirect: "follow" });
  if (!upstream.ok || !upstream.body) return NextResponse.redirect(pdf);
  const type = upstream.headers.get("content-type") || "";
  if (!/pdf|octet-stream/i.test(type)) return NextResponse.redirect(pdf);
  return new NextResponse(upstream.body, { headers: { "content-type": "application/pdf", "content-disposition": "inline", "cache-control": "private, max-age=3600" } });
}
