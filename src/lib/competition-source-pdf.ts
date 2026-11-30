import type { CompetitionAsset, CompetitionEdition } from '@/data/world-competitions';
import { mayCacheCompetitionAsset } from '@/lib/competition-pdf';

// Specific official hosts verified during the audit. No arbitrary user URL or redirects.
const HOSTS = new Set(['www.apmo-official.org', 'www.imo-official.org', 'www.georgmohr.dk', 'www.egmo.org', 'maa.org', 'seemous2020.auth.gr', 'www.svsu.edu', 'igo-official.com', 'math.mit.edu']);
const MAX_BYTES = 20 * 1024 * 1024;
export function isKnownCompetitionPdf(edition: CompetitionEdition, asset: CompetitionAsset): boolean {
  if (!mayCacheCompetitionAsset(edition, asset) || asset.source !== 'declared') return false;
  const declared = [edition.officialPdfUrl, edition.officialSolutionPdfUrl, ...(edition.assets ?? []).filter(a => a.source === 'declared' && a.format === 'pdf').map(a => a.url)];
  if (!declared.includes(asset.url)) return false;
  try {
    const url = new URL(asset.url);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && HOSTS.has(url.hostname);
  } catch { return false; }
}
export async function fetchKnownCompetitionPdf(edition: CompetitionEdition, asset: CompetitionAsset, range: string | null, request: typeof fetch = fetch): Promise<Response | null> {
  if (!isKnownCompetitionPdf(edition, asset) || (range && !/^bytes=\d+-\d*$/.test(range))) return null;
  try {
    const response = await request(asset.url, { redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000), headers: { Accept: 'application/pdf', ...(range ? {Range: range} : {}) } });
    const length = response.headers.get('content-length');
    if (![200,206].includes(response.status) || !response.body || !/^application\/pdf(?:\s*;|$)/i.test(response.headers.get('content-type') ?? '') ||
      (response.status === 206 && !response.headers.get('content-range')) || (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BYTES))) {
      await response.body?.cancel().catch(() => undefined); return null;
    }
    let bytes = 0;
    const body = response.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({ transform(chunk, controller) {
      bytes += chunk.byteLength;
      if (bytes > MAX_BYTES) { controller.error(new Error('PDF exceeds size limit')); return; }
      controller.enqueue(chunk);
    }}));
    return new Response(body, {status: response.status, headers: response.headers});
  } catch { return null; }
}
