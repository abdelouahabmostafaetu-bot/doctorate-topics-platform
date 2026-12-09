import { buildSearchText, detectBranch, isSports, mathScore } from "../theses/normalize";
import { OPENAIRE_PROVIDER_COUNTRY } from "./sources";

// OpenAIRE metadata is not guaranteed to be complete or internally consistent.
type SourceRecord = {
  id?: unknown; mainTitle?: unknown; publicationDate?: unknown;
  authors?: Array<{ fullName?: unknown }> | null;
  countries?: Array<{ code?: unknown }> | null;
  organizations?: Array<{ legalName?: unknown; countries?: Array<{ code?: unknown }> | null }> | null;
  subjects?: Array<{ subject?: { scheme?: unknown; value?: unknown } }> | null;
  instances?: Array<{ type?: unknown; urls?: unknown[] | null; hostedBy?: { key?: unknown } | null; accessRight?: { label?: unknown } | null }> | null;
};
export type ThesisDegree = "bachelor" | "master" | "doctorate" | "unspecified";
export type InternationalThesis = {
  _id: string; title: string; authors: string[]; country: string; countryBasis: "institution" | "repository" | "aggregator";
  university: string | null; year: number | null; branch: string; branchAr: string; degree?: ThesisDegree;
  sourceUrl: string; pdfUrl: string | null; st: string; visible: boolean; cycle: string; updatedAt: Date;
  sourceProvider?: string;
};
export const cleanText = (x: unknown, limit = 500) => typeof x === "string" ? x.trim().slice(0, limit) : "";
export const isoCountry = (x: unknown) => typeof x === "string" && /^[A-Z]{2}$/.test(x.toUpperCase()) ? x.toUpperCase() : "";
const code = (x: unknown) => typeof x === "string" && /^[A-Z]{2}$/.test(x) ? x : "";
export function safeUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const u = new URL(value.trim());
    if (u.protocol === "http:" && ["hdl.handle.net", "urn.kb.se", "dx.doi.org", "doi.org"].includes(u.hostname)) u.protocol = "https:";
    if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".") || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(u.hostname)) return null;
    return u.toString();
  } catch { return null; }
}
export function detectInternationalDegree(raw: string, fallback: ThesisDegree = "unspecified"): ThesisDegree {
  const t = raw.toLowerCase();
  if (/\b(ph\.?d|doctorat|doctoral|doctorate|dissertation|th[eè]se de doctorat|doktor|tesis doctoral|tese de doutorado)\b/i.test(t)) return "doctorate";
  if (/\b(bachelor|b\.?sc|licence|undergraduate|trabajo fin de grado|tfg|tcc|monografia|bachelorarbeit|kandidatuppsats|licenciatura)\b/i.test(t)) return "bachelor";
  if (/\b(master|m\.?sc|m\.?phil|m[eé]moire|masterarbeit|magister|trabajo fin de m[aá]ster|tfm|disserta[cç][aã]o de mestrado|laurea magistrale|examensarbete)\b/i.test(t)) return "master";
  return fallback;
}
const EXTRA_MATH_TERMS = /\b(mathemati[ck]|matem[aá]tic|math[eé]matiqu|algebra|alg[eè]bre|topolog|geometr|g[eé]om[eé]tri|hilbert|banach|sobolev|riemann|galois|stochast|markov|martingale|probabilit|statisti|differential equation|partial differential|fourier|laplace|ergodic|homolog|cohomolog|combinator|graph theory|number theory|prime number|diophantin|manifold|operator theory|functional analysis|complex analysis|real analysis|numerical analysis|finite element|optimal control|linear programming|convex optimization|dynamical system|lie group|lie algebra|category theory|elliptic curve|modular form|galois|ring theory|group theory|measure theory|lebesgue|banach|calculus of variations|navier.?stokes|schr[oö]dinger|dirichlet|neumann|eigenvalue|eigenfunction|fixed point|bayesian|regression|time series|wavelet|spline|simplex|hamiltonian|lagrangian)\b/i;
export function isMathThesisText(normalizedText: string, rawText = ""): boolean {
  if (isSports(normalizedText)) return false;
  return mathScore(normalizedText) >= 1 || EXTRA_MATH_TERMS.test(rawText);
}
export function normalizeRecord(raw: SourceRecord, cycle: string, degree: "bachelor" | "master" = "bachelor"): InternationalThesis | null {
  const id = cleanText(raw.id, 300), title = cleanText(raw.mainTitle, 1000);
  const instances = Array.isArray(raw.instances) ? raw.instances : [];
  const targetType = degree === "master" ? "Master thesis" : "Bachelor thesis";
  if (!id || !title || !instances.some(i => i.type === targetType)) return null;
  if (instances.some(i => /doctor|ph\.?d|postgraduate|magister/i.test(cleanText(i.type)))) return null;
  if (instances.some(i => degree === "master" ? /bachelor/i.test(cleanText(i.type)) : /master/i.test(cleanText(i.type)))) return null;
  if (!Array.isArray(raw.subjects) || !raw.subjects.some(s => s.subject?.scheme === "FOS" && s.subject?.value === "0101 mathematics")) return null;
  const orgs = (Array.isArray(raw.organizations) ? raw.organizations : []).filter(o => cleanText(o.legalName) && Array.isArray(o.countries));
  const orgCountries = [...new Set(orgs.flatMap(o => (o.countries || []).map(c => code(c.code))).filter(Boolean))];
  const repoCountries = [...new Set((Array.isArray(raw.countries) ? raw.countries : []).map(c => code(c.code)).filter(Boolean))];
  const bachelorOrMasterInstances = instances.filter(i => i.type === targetType);
  const providerCountries = [...new Set(bachelorOrMasterInstances.map(i => {
    const key = cleanText(i.hostedBy?.key, 200);
    return key ? OPENAIRE_PROVIDER_COUNTRY[key] || "" : "";
  }))];
  const inferredCountry = !orgCountries.length && !repoCountries.length && bachelorOrMasterInstances.length > 0 && providerCountries.length === 1 && providerCountries[0] ? providerCountries[0] : "";
  const candidates = orgCountries.length ? orgCountries : repoCountries.length ? repoCountries : inferredCountry ? [inferredCountry] : [];
  if (candidates.length !== 1 || candidates[0] === "DZ") return null;
  const country = candidates[0];
  const university = orgCountries.length ? cleanText(orgs.find(o => (o.countries || []).some(c => code(c.code) === country))?.legalName) || null : null;
  const links = instances.filter(i => i.type === targetType && i.accessRight?.label === "OPEN").flatMap(i => (i.urls || []).map(safeUrl).filter((u): u is string => !!u));
  if (!links.length) return null;
  const sourceUrl = links.find(u => !/\.pdf(?:[?#]|$)/i.test(u)) || links[0];
  const pdfUrl = links.find(u => /\.pdf(?:[?#]|$)/i.test(u)) || null;
  const authors = (Array.isArray(raw.authors) ? raw.authors : []).map(a => cleanText(a.fullName, 200)).filter(Boolean).slice(0, 20);
  const yearRaw = cleanText(raw.publicationDate, 20).match(/^\d{4}/)?.[0];
  const y = yearRaw ? Number(yearRaw) : 0;
  const year = y >= 1000 && y <= new Date().getFullYear() + 1 ? y : null;
  const branch = detectBranch(buildSearchText(title));
  return { _id: id, title, authors, country, countryBasis: orgCountries.length ? "institution" : inferredCountry ? "aggregator" : "repository", university, year, degree, branch: branch.key, branchAr: branch.ar, sourceUrl, pdfUrl, st: buildSearchText(title, authors, university), visible: true, cycle, updatedAt: new Date(), sourceProvider: "openaire" };
}
export function countryName(country: string): string {
  try { return new Intl.DisplayNames(["ar"], { type: "region" }).of(country) || country; } catch { return country; }
}
export function countryFlag(country: string): string {
  return /^[A-Z]{2}$/.test(country) ? [...country].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
}
