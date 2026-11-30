import type { CompetitionAsset, CompetitionEdition, WorldCompetition } from "@/data/world-competitions";

// Explicit official files: the host's homepage does not contain the papers.
// Keep the source links and their day/language labels independently selectable.
export const EGMO_2026_ASSETS: CompetitionAsset[] = [
  { label: "اليوم الأول · العربية", url: "https://www.egmo.org/egmos/egmo15/paper-day1-Arabic.pdf", kind: "problems", language: "ar", format: "pdf", source: "declared" },
  { label: "اليوم الثاني · العربية", url: "https://www.egmo.org/egmos/egmo15/paper-day2-Arabic.pdf", kind: "problems", language: "ar", format: "pdf", source: "declared" },
  { label: "اليوم الأول · الفرنسية", url: "https://www.egmo.org/egmos/egmo15/paper-day1-French.pdf", kind: "problems", language: "fr", format: "pdf", source: "declared" },
  { label: "اليوم الثاني · الفرنسية", url: "https://www.egmo.org/egmos/egmo15/paper-day2-French.pdf", kind: "problems", language: "fr", format: "pdf", source: "declared" },
  { label: "اليوم الأول · الإنجليزية", url: "https://www.egmo.org/egmos/egmo15/paper-day1-English.pdf", kind: "problems", language: "en", format: "pdf", source: "declared" },
  { label: "اليوم الثاني · الإنجليزية", url: "https://www.egmo.org/egmos/egmo15/paper-day2-English.pdf", kind: "problems", language: "en", format: "pdf", source: "declared" },
  { label: "المسائل والحلول الرسمية · الإنجليزية", url: "https://www.egmo.org/egmos/egmo15/solutions.pdf", kind: "solutions", language: "en", format: "pdf", source: "declared" },
]

/** Override only this edition; all other competitions keep their existing data. */
export function withEgmo2026Edition(competition: WorldCompetition, edition: CompetitionEdition): CompetitionEdition {
  if (competition.slug !== "egmo" || edition.year !== 2026) return edition;
  return { ...edition, officialProblemsUrl: "https://www.egmo.org/egmos/egmo15/", resultsUrl: "https://www.egmo.org/egmos/egmo15/scoreboard/", officialPdfUrl: EGMO_2026_ASSETS[0].url, assets: EGMO_2026_ASSETS };
}
