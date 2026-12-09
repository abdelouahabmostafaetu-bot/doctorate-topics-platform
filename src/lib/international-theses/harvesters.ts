import { buildSearchText, detectBranch } from "../theses/normalize";
import {
  cleanText,
  detectInternationalDegree,
  isMathThesisText,
  isoCountry,
  safeUrl,
  type InternationalThesis,
  type ThesisDegree,
} from "./normalize";
import type { InternationalRepoSource } from "./sources";

const UA = "DocMathDZ/1.0 (https://www.docmathdz.dev; mailto:contact@docmathdz.dev)";
const MAX_YEAR = new Date().getFullYear() + 1;
const validYear = (y: unknown): number | null => {
  const n = typeof y === "number" ? y : Number(String(y ?? "").match(/\b(19|20)\d{2}\b/)?.[0] || 0);
  return Number.isFinite(n) && n >= 1950 && n <= MAX_YEAR ? n : null;
};

// ============================================================================
// 1) HAL / DUMAS (France — Mémoires de Master / Licence en Mathématiques)
// ============================================================================
type HalDoc = {
  docid?: string | number;
  title_s?: string[];
  authFullName_s?: string[];
  producedDateY_i?: number;
  uri_s?: string;
  fileMain_s?: string;
  structName_s?: string[];
  docType_s?: string;
};

export function normalizeHalRecord(doc: HalDoc, cycle: string): InternationalThesis | null {
  const docid = cleanText(String(doc.docid ?? ""), 120);
  const title = cleanText(Array.isArray(doc.title_s) ? doc.title_s[0] : "", 1000);
  if (!docid || !title) return null;
  const sourceUrl = safeUrl(doc.uri_s);
  const pdfUrl = safeUrl(doc.fileMain_s);
  if (!sourceUrl && !pdfUrl) return null;
  const university = cleanText(Array.isArray(doc.structName_s) ? doc.structName_s[0] : "", 300) || null;
  const authors = (Array.isArray(doc.authFullName_s) ? doc.authFullName_s : [])
    .map(a => cleanText(a, 200))
    .filter(Boolean)
    .slice(0, 20);
  const degree: ThesisDegree = doc.docType_s === "THESE"
    ? "doctorate"
    : detectInternationalDegree(title, "master");
  const branch = detectBranch(buildSearchText(title));
  return {
    _id: `hal:${docid}`,
    title,
    authors,
    country: "FR",
    countryBasis: university ? "institution" : "aggregator",
    university,
    year: validYear(doc.producedDateY_i),
    degree,
    branch: branch.key,
    branchAr: branch.ar,
    sourceUrl: sourceUrl || pdfUrl!,
    pdfUrl,
    st: buildSearchText(title, authors, university),
    visible: true,
    cycle,
    updatedAt: new Date(),
    sourceProvider: "hal",
  };
}

export async function harvestHal(cycle: string, maxRows = 500): Promise<InternationalThesis[]> {
  const results: InternationalThesis[] = [];
  const pageSize = 100;
  for (let start = 0; start < maxRows; start += pageSize) {
    const url = new URL("https://api.archives-ouvertes.fr/search/");
    url.searchParams.set("q", "domain_s:*math*");
    url.searchParams.set("fq", "docType_s:(MEM OR THESE)");
    url.searchParams.set("rows", String(pageSize));
    url.searchParams.set("start", String(start));
    url.searchParams.set("sort", "producedDateY_i desc");
    url.searchParams.set("wt", "json");
    url.searchParams.set("fl", "docid,title_s,authFullName_s,producedDateY_i,uri_s,fileMain_s,structName_s,docType_s");
    const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "User-Agent": UA, Accept: "application/json" } });
    if (!r.ok) break;
    const data = await r.json();
    const docs: HalDoc[] = data?.response?.docs ?? [];
    if (!docs.length) break;
    for (const d of docs) {
      const m = normalizeHalRecord(d, cycle);
      if (m) results.push(m);
    }
    if (docs.length < pageSize) break;
  }
  return results;
}

// ============================================================================
// 2) OpenAlex (110+ Countries — Open-Access Mathematics Dissertations/Theses)
// ============================================================================
type OpenAlexWork = {
  id?: string;
  title?: string;
  publication_year?: number;
  authorships?: Array<{
    author?: { display_name?: string };
    institutions?: Array<{ display_name?: string; country_code?: string }>;
  }>;
  best_oa_location?: {
    landing_page_url?: string | null;
    pdf_url?: string | null;
    source?: { display_name?: string | null } | null;
  } | null;
  open_access?: { oa_url?: string | null } | null;
};

export function normalizeOpenAlexRecord(
  w: OpenAlexWork,
  cycle: string,
  forcedCountry?: string
): InternationalThesis | null {
  const rawId = cleanText(w.id, 200).replace(/^https?:\/\/openalex\.org\//i, "");
  const title = cleanText(w.title, 1000);
  if (!rawId || !title) return null;

  const insts = (w.authorships ?? []).flatMap(a => a.institutions ?? []);
  const instCountries = [...new Set(insts.map(i => isoCountry(i.country_code)).filter(Boolean))];
  const country = forcedCountry
    ? isoCountry(forcedCountry)
    : instCountries.length === 1
      ? instCountries[0]
      : "";
  if (!country || country === "DZ") return null;

  const pdfUrl = safeUrl(w.best_oa_location?.pdf_url);
  const landing = safeUrl(w.best_oa_location?.landing_page_url) || safeUrl(w.open_access?.oa_url);
  const sourceUrl = landing || pdfUrl;
  if (!sourceUrl) return null;

  const matchingInst = insts.find(i => isoCountry(i.country_code) === country);
  const university = cleanText(matchingInst?.display_name, 300) || null;
  const authors = (w.authorships ?? [])
    .map(a => cleanText(a.author?.display_name, 200))
    .filter(Boolean)
    .slice(0, 20);
  const degreeHintText = [title, w.best_oa_location?.source?.display_name || ""].join(" ");
  const degree = detectInternationalDegree(degreeHintText, "unspecified");
  const branch = detectBranch(buildSearchText(title));

  return {
    _id: `oa:${rawId}`,
    title,
    authors,
    country,
    countryBasis: university ? "institution" : "repository",
    university,
    year: validYear(w.publication_year),
    degree,
    branch: branch.key,
    branchAr: branch.ar,
    sourceUrl,
    pdfUrl,
    st: buildSearchText(title, authors, university),
    visible: true,
    cycle,
    updatedAt: new Date(),
    sourceProvider: "openalex",
  };
}

export async function harvestOpenAlexCountry(
  countryCode: string,
  cycle: string,
  perPage = 50,
  maxPages = 1
): Promise<InternationalThesis[]> {
  const cc = isoCountry(countryCode);
  if (!cc || cc === "DZ") return [];
  const results: InternationalThesis[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const url = new URL("https://api.openalex.org/works");
    url.searchParams.set(
      "filter",
      `type:dissertation,primary_topic.field.id:fields/26,is_oa:true,authorships.institutions.country_code:${cc}`
    );
    url.searchParams.set("sort", "publication_year:desc");
    url.searchParams.set("per-page", String(Math.min(200, perPage)));
    url.searchParams.set("page", String(page));
    url.searchParams.set("select", "id,title,publication_year,authorships,best_oa_location,open_access");
    const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "User-Agent": UA, Accept: "application/json" } });
    if (!r.ok) break;
    const data = await r.json();
    const works: OpenAlexWork[] = data?.results ?? [];
    if (!works.length) break;
    for (const w of works) {
      const m = normalizeOpenAlexRecord(w, cycle, cc);
      if (m) results.push(m);
    }
    if (works.length < perPage) break;
  }
  return results;
}

// ============================================================================
// 3) OAI-PMH Harvester (105+ Curated International University Repositories)
// ============================================================================
function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function dcValues(recordXml: string, tag: string): string[] {
  const re = new RegExp(`<(?:dc:)?${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:dc:)?${tag}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(recordXml)) !== null) {
    const v = decodeXml(m[1]);
    if (v) out.push(v);
  }
  return out;
}

export async function harvestOaiRepo(
  repo: InternationalRepoSource,
  cycle: string,
  maxPages = 2
): Promise<{ records: InternationalThesis[]; scanned: number; error?: string }> {
  if (repo.country === "DZ") return { records: [], scanned: 0 };
  const records: InternationalThesis[] = [];
  let scanned = 0;
  let resumptionToken: string | null = null;

  for (let p = 0; p < maxPages; p++) {
    const url = new URL(repo.oaiUrl);
    url.searchParams.set("verb", "ListRecords");
    if (resumptionToken) {
      url.searchParams.set("resumptionToken", resumptionToken);
    } else {
      url.searchParams.set("metadataPrefix", "oai_dc");
      if (repo.set) url.searchParams.set("set", repo.set);
    }

    let xml = "";
    try {
      const r = await fetch(url, {
        signal: AbortSignal.timeout(15000),
        headers: { "User-Agent": UA, Accept: "application/xml, text/xml" },
      });
      if (!r.ok) return { records, scanned, error: `HTTP ${r.status}` };
      xml = await r.text();
    } catch (e) {
      return { records, scanned, error: e instanceof Error ? e.message : "fetch failed" };
    }

    const recordMatches = xml.match(/<record[\s>][\s\S]*?<\/record>/gi) ?? [];
    if (!recordMatches.length) break;

    for (const rec of recordMatches) {
      if (/<header[^>]*status="deleted"/i.test(rec)) continue;
      scanned++;
      const oaiId = rec.match(/<identifier>([^<]+)<\/identifier>/i)?.[1]?.trim();
      const titles = dcValues(rec, "title");
      const title = cleanText(titles[0], 1000);
      if (!oaiId || !title) continue;

      const subjects = dcValues(rec, "subject");
      const descriptions = dcValues(rec, "description");
      const types = dcValues(rec, "type");
      const rawCombined = [title, ...subjects, ...types, descriptions[0]?.slice(0, 400) || ""].join(" ");
      const normalizedCombined = buildSearchText(rawCombined);

      if (!isMathThesisText(normalizedCombined, rawCombined)) continue;

      const identifiers = dcValues(rec, "identifier");
      const relations = dcValues(rec, "relation");
      const links = [...identifiers, ...relations]
        .map(safeUrl)
        .filter((u): u is string => Boolean(u));
      if (!links.length) continue;

      const sourceUrl = links.find(u => !/\.pdf(?:[?#]|$)/i.test(u)) || links[0];
      const pdfUrl = links.find(u => /\.pdf(?:[?#]|$)/i.test(u)) || null;
      const authors = dcValues(rec, "creator").map(a => cleanText(a, 200)).filter(Boolean).slice(0, 20);
      const dates = dcValues(rec, "date");
      const year = dates.map(validYear).find((y): y is number => y !== null) ?? null;
      const degree = detectInternationalDegree(
        [...types, title].join(" "),
        repo.degreeHint && repo.degreeHint !== "auto" ? repo.degreeHint : "unspecified"
      );
      const branch = detectBranch(buildSearchText(title, subjects));

      records.push({
        _id: `oai:${repo.id}:${oaiId.slice(0, 200)}`,
        title,
        authors,
        country: repo.country,
        countryBasis: repo.countryBasis,
        university: repo.countryBasis === "institution" ? repo.name : null,
        year,
        degree,
        branch: branch.key,
        branchAr: branch.ar,
        sourceUrl,
        pdfUrl,
        st: buildSearchText(title, authors, repo.name),
        visible: true,
        cycle,
        updatedAt: new Date(),
        sourceProvider: `oai:${repo.id}`,
      });
    }

    const tokenMatch = xml.match(/<resumptionToken[^>]*>([^<]+)<\/resumptionToken>/i);
    resumptionToken = tokenMatch?.[1]?.trim() || null;
    if (!resumptionToken) break;
  }

  return { records, scanned };
}
