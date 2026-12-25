import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { internationalCol } from "@/lib/international-theses/db";
import { safeUrl } from "@/lib/international-theses/normalize";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HEADERS = {
  "user-agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
  accept: "text/html,application/pdf,*/*",
};

// Spain (and other DSpace repositories) often store only a handle landing
// page in sourceUrl with pdfUrl = null. Resolve the landing page to the
// real bitstream PDF so the in-site reader works.
async function probePdf(cand: string): Promise<string | null> {
  const safe = safeUrl(cand);
  if (!safe) return null;
  try {
    const probe = await fetch(safe, {
      headers: { ...HEADERS, range: "bytes=0-1023" },
      redirect: "follow",
    });
    if (!probe.ok || !probe.body) return null;
    const head = new Uint8Array(await probe.arrayBuffer());
    if (head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46) {
      return probe.url || safe;
    }
  } catch {
    return null;
  }
  return null;
}

function pdfCandidates(text: string, base: string): string[] {
  const candidates: string[] = [];
  const meta =
    text.match(/name=["']citation_pdf_url["'][^>]*content=["']([^"']+)/i) ||
    text.match(/content=["']([^"']+)["'][^>]*name=["']citation_pdf_url/i);
  if (meta) candidates.push(meta[1]);
  for (const m of text.matchAll(/(?:href=["']|https?:\/\/)([^"'<>\s]+)/gi)) {
    const href = m[1].replace(/&amp;/g, "&");
    const bit = href.match(/\/bitstreams\/([0-9a-f-]{36})\/download/i);
    if (bit) {
      candidates.push(new URL(`/server/api/core/bitstreams/${bit[1]}/content`, base).toString());
    } else if (/\.pdf(\?|$)/i.test(href) && !/license/i.test(href)) {
      candidates.push(new URL(href, base).toString());
    } else if (href.includes("/bitstream/")) {
      candidates.push(new URL(href, base).toString());
    }
  }
  return [...new Set(candidates)].slice(0, 8);
}

async function resolvePdfFromLanding(sourceUrl: string): Promise<string | null> {
  let finalUrl = sourceUrl;
  try {
    const page = await fetch(sourceUrl, { headers: HEADERS, redirect: "follow" });
    finalUrl = page.url || sourceUrl;
    if (page.ok) {
      const html = (await page.text()).slice(0, 800_000);
      for (const cand of pdfCandidates(html, finalUrl)) {
        const pdf = await probePdf(cand);
        if (pdf) return pdf;
      }
    }
  } catch {
    /* fall through to OAI */
  }
  // DSpace OAI-PMH (ore/xoai) exposes bitstreams even when the landing
  // page is JS-only or bot-blocked (UPC 418, UPV RiuNet).
  const handle =
    finalUrl.match(/\/handle\/(\d+\/\d+)/)?.[1] ||
    sourceUrl.match(/hdl\.handle\.net\/(\d+\/\d+)/)?.[1];
  if (!handle) return null;
  try {
    const origin = new URL(finalUrl).origin;
    const host = new URL(finalUrl).hostname;
    for (const prefix of ["ore", "xoai"]) {
      const oai =
        `${origin}/server/oai/request?verb=GetRecord&metadataPrefix=${prefix}` +
        `&identifier=${encodeURIComponent(`oai:${host}:${handle}`)}`;
      const res = await fetch(oai, { headers: HEADERS, redirect: "follow" }).catch(() => null);
      if (!res || !res.ok) continue;
      const xml = (await res.text()).slice(0, 800_000);
      for (const cand of pdfCandidates(xml, origin)) {
        const pdf = await probePdf(cand);
        if (pdf) return pdf;
      }
    }
  } catch {
    return null;
  }
  return null;
}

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
  if (!doc) return new NextResponse("not found", { status: 404 });
  let pdf = safeUrl(doc.pdfUrl);
  if (!pdf && doc.sourceUrl) {
    pdf = await resolvePdfFromLanding(doc.sourceUrl);
    if (pdf) {
      // Write back so the next open (and the PDF filter) hits it directly.
      col.updateOne({ _id: doc._id }, { $set: { pdfUrl: pdf } }).catch(() => {});
    }
  }
  if (!pdf) return NextResponse.redirect(doc.sourceUrl);
  const upstream = await fetch(pdf, { headers: HEADERS, redirect: "follow" }).catch(() => null);
  if (!upstream || !upstream.ok || !upstream.body) return NextResponse.redirect(pdf);
  // Some Spanish repositories serve the PDF with a wrong content-type
  // (text/html). Trust the %PDF magic bytes instead of the header.
  const reader = upstream.body.getReader();
  const first = await reader.read();
  const head = first.value ?? new Uint8Array();
  const isPdf =
    head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46;
  const type = upstream.headers.get("content-type") || "";
  if (!isPdf && !/pdf|octet-stream/i.test(type)) {
    reader.cancel().catch(() => {});
    return NextResponse.redirect(pdf);
  }
  const stream = new ReadableStream({
    start(controller) {
      if (head.length) controller.enqueue(head);
    },
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
  return new NextResponse(stream, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": "inline",
      "cache-control": "private, max-age=3600",
    },
  });
}
