/** Direct PDF sources used by the foreign-topic imports. Never accept a URL from a request. */
const PROXY_HOSTS = new Set([
  // تخزين المنصة نفسها (Azure Blob) — يُجلب عبر البروكسي لتفادي قيود CORS
  "doctoratelectures.blob.core.windows.net",
  "cst.temple.edu", "dms.umontreal.ca", "math.charlotte.edu", "math.metu.edu.tr",
  "drive.google.com", "drive.usercontent.google.com",
  "mathdept.ucr.edu", "mathematics.jhu.edu", "pgmat.ufc.br",
  "posmat.ufabc.edu.br", "www.bc.edu", "www.concordia.ca",
  "www.ime.unicamp.br", "www.math.arizona.edu", "www.math.mcgill.ca",
  "www.math.uwo.ca", "www.mcgill.ca", "www.mun.ca",
]);

type DocumentTopic = {
  source: string;
  files: { kind: string; url: string }[];
};

export function getTopicDocument(topic: DocumentTopic): string | null {
  const candidates = [
    ...topic.files.filter((file) => file.kind === "exam_pdf").map((file) => file.url),
    topic.source,
  ];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate.trim());
      if (url.protocol === "https:" && !url.username && !url.password &&
        (/\.pdf$/i.test(url.pathname) || (url.hostname === "drive.google.com" && url.pathname === "/uc" && /^[a-zA-Z0-9_-]+$/.test(url.searchParams.get("id") || "")))) {
        return url.toString();
      }
    } catch { /* A source can be descriptive text rather than a URL. */ }
  }
  return null;
}

export function canProxyTopicDocument(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && !url.password && PROXY_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

/**
 * A transfer may only use the topic's explicit source, not a cached exam_pdf.
 * Unknown or non-direct sources are deliberately left for manual review.
 * This is source selection only; the transfer worker must still validate DNS
 * and each redirect before performing any network request.
 */
export function getOfficialTransferDocument(topic: DocumentTopic): string | null {
  const url = getTopicDocument({ source: topic.source, files: [] });
  if (!url || !canProxyTopicDocument(url)) return null;
  if (new URL(url).hostname === "doctoratelectures.blob.core.windows.net") return null;
  return url;
}

/** Prefer the trusted official PDF, but keep an approved stored copy as fallback. */
export function getProxyDocumentCandidates(topic: DocumentTopic): string[] {
  return [...new Set(
    [getOfficialTransferDocument(topic), getTopicDocument(topic)]
      .filter((url): url is string => Boolean(url && canProxyTopicDocument(url)))
  )];
}
