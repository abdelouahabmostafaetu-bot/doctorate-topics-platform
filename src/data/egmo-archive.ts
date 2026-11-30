import type { CompetitionAsset, CompetitionEdition, WorldCompetition } from "@/data/world-competitions";
import { withEgmo2026Edition } from "@/data/egmo-2026";

// These filenames were linked from the official edition pages and verified as PDFs.
const VERIFIED: Record<number, string[]> = {
  2012: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf"],
  2013: ["paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2014: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf"],
  2015: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2016: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2017: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2018: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2019: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf"],
  2020: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2021: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2022: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2023: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2024: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
  2025: ["paper-day1-Arabic.pdf", "paper-day1-French.pdf", "paper-day1-English.pdf", "paper-day2-Arabic.pdf", "paper-day2-French.pdf", "paper-day2-English.pdf", "solutions.pdf"],
};

export function withEgmoArchiveEdition(competition: WorldCompetition, edition: CompetitionEdition): CompetitionEdition {
  if (competition.slug !== "egmo") return edition;
  if (edition.year === 2026) return withEgmo2026Edition(competition, edition);
  const filenames = VERIFIED[edition.year];
  if (!filenames?.length) return edition;
  const archive = `https://www.egmo.org/egmos/egmo${edition.year - 2011}/`;
  const languages: Record<string, string> = { Arabic: "العربية", French: "الفرنسية", English: "الإنجليزية" };
  const assets: CompetitionAsset[] = filenames.map((filename) => {
    const match = /^paper-day([12])-(Arabic|French|English)\.pdf$/.exec(filename);
    const label = match ? `اليوم ${match[1] === "1" ? "الأول" : "الثاني"} · ${languages[match[2]]}` : "المسائل والحلول الرسمية · الإنجليزية";
    return { label, url: archive + filename, kind: match ? "problems" : "solutions", format: "pdf", source: "declared" };
  });
  return { ...edition, officialProblemsUrl: archive, resultsUrl: archive, officialPdfUrl: assets.find((a) => a.kind === "problems")?.url, assets };
}
