import { EGMO_2026_ASSETS } from "@/data/egmo-2026";
import type { CompetitionAsset } from "@/data/world-competitions";

const MAX_BYTES = 20 * 1024 * 1024;
const officialUrls = new Set(EGMO_2026_ASSETS.map((asset) => asset.url));

/** Only our explicitly declared official EGMO 2026 PDFs, never a request URL. */
export function isEgmo2026Pdf(slug: string, year: number, asset: CompetitionAsset): boolean {
  return slug === "egmo" && year === 2026 && asset.source === "declared" &&
    asset.format === "pdf" && officialUrls.has(asset.url);
}

/** Bounded fallback when the Appwrite cache is unavailable; redirects are forbidden. */
export async function fetchEgmo2026Pdf(asset: CompetitionAsset, range: string | null, request: typeof fetch = fetch): Promise<Response | null> {
  if (!isEgmo2026Pdf("egmo", 2026, asset) || (range && !/^bytes=\d+-\d*$/.test(range))) return null;
  try {
    const response = await request(asset.url, {
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { Accept: "application/pdf", ...(range ? { Range: range } : {}) },
    });
    const length = response.headers.get("content-length");
    if (![200, 206].includes(response.status) || !response.body ||
        !/^application\/pdf(?:\s*;|$)/i.test(response.headers.get("content-type") ?? "") ||
        (response.status === 206 && !response.headers.get("content-range")) ||
        (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BYTES))) {
      await response.body?.cancel().catch(() => undefined);
      return null;
    }
    let bytes = 0;
    const limited = response.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > MAX_BYTES) { controller.error(new Error("PDF exceeds size limit")); return; }
        controller.enqueue(chunk);
      },
    }));
    return new Response(limited, { status: response.status, headers: response.headers });
  } catch {
    return null;
  }
}
