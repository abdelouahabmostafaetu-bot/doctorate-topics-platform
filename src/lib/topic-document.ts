import { isIP } from "node:net";
import { correctedOfficialSource } from "@/lib/official-source-corrections";
import { WORLD_PDF_HOSTS } from "@/lib/static-world-pdf-topics";
import { WORLD_PDF_HOSTS_EXTRA } from "@/lib/static-world-pdf-hosts-extra";

/** Direct PDF sources used by the foreign-topic imports. Never accept a URL from a request. */
const PROXY_HOSTS = new Set([
  // تخزين المنصة نفسها (Azure Blob) — يُجلب عبر البروكسي لتفادي قيود CORS
  "doctoratelectures.blob.core.windows.net",
  "cst.temple.edu", "dms.umontreal.ca", "math.charlotte.edu", "math.metu.edu.tr",
  "www.math.rutgers.edu", "math.rutgers.edu",
  "drive.google.com", "drive.usercontent.google.com",
  "mathdept.ucr.edu", "mathematics.jhu.edu", "pgmat.ufc.br",
  "posmat.ufabc.edu.br", "www.bc.edu", "www.concordia.ca",
  "www.ime.unicamp.br", "www.math.arizona.edu", "www.math.mcgill.ca",
  "www.math.uwo.ca", "www.mcgill.ca", "www.mun.ca",
  "agreg.org", // هيئة تحكيم الأغريغاسيون الفرنسية — مواضيع رسمية PDF
  "finfo.usthb.dz", "staff.univ-batna2.dz", // جامعات جزائرية — مواضيع دكتوراه إعلام آلي رسمية PDF
  ...WORLD_PDF_HOSTS,
  ...WORLD_PDF_HOSTS_EXTRA,
]);

type DocumentTopic = {
  source: string;
  files: { kind: string; url: string }[];
};

function directDocument(candidate: string): string | null {
  try {
    const url = new URL(correctedOfficialSource(candidate).trim());
    if (url.protocol === "https:" && !url.username && !url.password &&
      (/\.pdf$/i.test(url.pathname) || (url.hostname === "drive.google.com" && url.pathname === "/uc" && /^[a-zA-Z0-9_-]+$/.test(url.searchParams.get("id") || "")))) {
      return url.toString();
    }
  } catch { /* A source can be descriptive text rather than a URL. */ }
  return null;
}

export function getTopicDocument(topic: DocumentTopic): string | null {
  const candidates = [
    ...topic.files.filter((file) => file.kind === "exam_pdf").map((file) => file.url),
    topic.source,
  ];
  for (const candidate of candidates) {
    const url = directDocument(candidate);
    if (url) return url;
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

// This permits selection for the transfer worker, not fetching from the site.
// The worker must resolve and pin a public IP for every hop.
function canTransferPublicDocument(value: string): boolean {
  if (process.env.TOPIC_PDF_ALLOW_PUBLIC_HOSTS !== "true" ||
      process.env.TOPIC_PDF_CACHE_ENABLED !== "true") return false;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" && !url.port && !url.username && !url.password &&
      host.includes(".") && !host.endsWith(".") &&
      !isIP(host.replace(/^\[|\]$/g, "")) &&
      !/(?:^|\.)(?:localhost|local|internal)$/.test(host);
  } catch {
    return false;
  }
}

/**
 * A transfer may use only a direct PDF recorded on the topic and hosted by an
 * approved provider, or an opt-in public host, never the old Azure copy. A direct exam_pdf is useful
 * when the source field points to a university landing page.
 * This is source selection only; the transfer worker must still validate DNS
 * and each redirect before performing any network request.
 */
export function getOfficialTransferDocument(topic: DocumentTopic): string | null {
  for (const candidate of [topic.source, ...topic.files.filter((file) => file.kind === "exam_pdf").map((file) => file.url)]) {
    const url = directDocument(candidate);
    if (url && (canProxyTopicDocument(url) || canTransferPublicDocument(url)) &&
        new URL(url).hostname !== "doctoratelectures.blob.core.windows.net") return url;
  }
  return null;
}

/** Prefer the trusted official PDF, but keep an approved stored copy as fallback. */
export function getProxyDocumentCandidates(topic: DocumentTopic): string[] {
  const urls = [topic.source, ...topic.files.filter((file) => file.kind === "exam_pdf").map((file) => file.url)]
    .map(directDocument)
    .filter((url): url is string => Boolean(url && canProxyTopicDocument(url)));
  const nonLegacy = urls.filter((url) => new URL(url).hostname !== "doctoratelectures.blob.core.windows.net");
  const legacy = urls.filter((url) => new URL(url).hostname === "doctoratelectures.blob.core.windows.net");
  return [...new Set([...nonLegacy, ...legacy])];
}
