import { createHash } from "node:crypto";
import type { CompetitionAsset, CompetitionEdition } from "@/data/world-competitions";

/** A stable identifier, not a user-supplied URL or a position in a changing archive. */
export function competitionAssetId(url: string): string {
  return createHash("sha256").update(url).digest("hex");
}

/** Do not mirror link-only editions or links discovered on unrelated domains. */
export function mayCacheCompetitionAsset(edition: CompetitionEdition, asset: CompetitionAsset): boolean {
  if (!edition.published || edition.mirrorPolicy === "link-only" || asset.format !== "pdf") return false;
  if (asset.source === "declared") return true;
  try {
    const archive = new URL(edition.officialProblemsUrl ?? "");
    const document = new URL(asset.url);
    return archive.hostname.toLowerCase() === document.hostname.toLowerCase();
  } catch {
    return false;
  }
}
