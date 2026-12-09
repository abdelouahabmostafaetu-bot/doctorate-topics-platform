import { buildSearchText, detectBranch } from "../theses/normalize";

// OpenAIRE metadata is not guaranteed to be complete or internally consistent.
type SourceRecord = {
  id?: unknown; mainTitle?: unknown; publicationDate?: unknown;
  authors?: Array<{ fullName?: unknown }> | null;
  countries?: Array<{ code?: unknown }> | null;
  organizations?: Array<{ legalName?: unknown; countries?: Array<{ code?: unknown }> | null }> | null;
  subjects?: Array<{ subject?: { scheme?: unknown; value?: unknown } }> | null;
  instances?: Array<{ type?: unknown; urls?: unknown[] | null; hostedBy?: { key?: unknown } | null; accessRight?: { label?: unknown } | null }> | null;
};
export type ThesisDegree = "bachelor" | "master";
export type InternationalThesis = {
  _id: string; title: string; authors: string[]; country: string; countryBasis: "institution" | "repository" | "aggregator";
  university: string | null; year: number | null; branch: string; branchAr: string; degree?: ThesisDegree;
  sourceUrl: string; pdfUrl: string | null; st: string; visible: boolean; cycle: string; updatedAt: Date;
};
const text = (x: unknown, limit = 500) => typeof x === "string" ? x.trim().slice(0, limit) : "";
const code = (x: unknown) => typeof x === "string" && /^[A-Z]{2}$/.test(x) ? x : "";
function safeUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const u = new URL(value);
    if (u.protocol === "http:" && ["hdl.handle.net", "urn.kb.se"].includes(u.hostname)) u.protocol = "https:";
    if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".") || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(u.hostname)) return null;
    return u.toString();
  } catch { return null; }
}
export function normalizeRecord(raw: SourceRecord, cycle: string, degree: ThesisDegree = "bachelor"): InternationalThesis | null {
  const id = text(raw.id, 300), title = text(raw.mainTitle, 1000);
  const instances = Array.isArray(raw.instances) ? raw.instances : [];
  const targetType = degree === "master" ? "Master thesis" : "Bachelor thesis";
  if (!id || !title || !instances.some(i => i.type === targetType)) return null;
  if (instances.some(i => /doctor|ph\.?d|postgraduate|magister/i.test(text(i.type)))) return null;
  if (instances.some(i => degree === "master" ? /bachelor/i.test(text(i.type)) : /master/i.test(text(i.type)))) return null;
  if (!Array.isArray(raw.subjects) || !raw.subjects.some(s => s.subject?.scheme === "FOS" && s.subject?.value === "0101 mathematics")) return null;
  const orgs = (Array.isArray(raw.organizations) ? raw.organizations : []).filter(o => text(o.legalName) && Array.isArray(o.countries));
  const orgCountries = [...new Set(orgs.flatMap(o => (o.countries || []).map(c => code(c.code))).filter(Boolean))];
  const repoCountries = [...new Set((Array.isArray(raw.countries) ? raw.countries : []).map(c => code(c.code)).filter(Boolean))];
  // RECOLECTA is Spain's national open-repository aggregator, as documented in
  // OpenAIRE's data-source registry. This is the aggregator's country, not a
  // claim about an author or university. Never infer other provider countries.
  const bachelorOrMasterInstances = instances.filter(i => i.type === targetType);
  const recolectaOnly = bachelorOrMasterInstances.length > 0 && bachelorOrMasterInstances.every(i => i.hostedBy?.key === "openaire____::4cb2a3eb94033446c37331f60fad0847");
  const inferred = !orgCountries.length && !repoCountries.length && recolectaOnly;
  const candidates = orgCountries.length ? orgCountries : repoCountries.length ? repoCountries : inferred ? ["ES"] : [];
  if (candidates.length !== 1 || candidates[0] === "DZ") return null;
  const country = candidates[0];
  const university = orgCountries.length ? text(orgs.find(o => (o.countries || []).some(c => code(c.code) === country))?.legalName) || null : null;
  const links = instances.filter(i => i.type === targetType && i.accessRight?.label === "OPEN").flatMap(i => (i.urls || []).map(safeUrl).filter((u): u is string => !!u));
  if (!links.length) return null;
  const sourceUrl = links.find(u => !/\.pdf(?:[?#]|$)/i.test(u)) || links[0];
  const pdfUrl = links.find(u => /\.pdf(?:[?#]|$)/i.test(u)) || null;
  const authors = (Array.isArray(raw.authors) ? raw.authors : []).map(a => text(a.fullName, 200)).filter(Boolean).slice(0, 20);
  const yearRaw = text(raw.publicationDate, 20).match(/^\d{4}/)?.[0];
  const y = yearRaw ? Number(yearRaw) : 0;
  const year = y >= 1000 && y <= new Date().getFullYear() + 1 ? y : null;
  const branch = detectBranch(buildSearchText(title));
  return { _id: id, title, authors, country, countryBasis: orgCountries.length ? "institution" : inferred ? "aggregator" : "repository", university, year, degree, branch: branch.key, branchAr: branch.ar, sourceUrl, pdfUrl, st: buildSearchText(title, authors, university), visible: true, cycle, updatedAt: new Date() };
}
export function countryName(country: string): string {
  try { return new Intl.DisplayNames(["ar"], { type: "region" }).of(country) || country; } catch { return country; }
}
export function countryFlag(country: string): string {
  return /^[A-Z]{2}$/.test(country) ? [...country].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
}
