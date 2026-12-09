/**
 * Standalone Algerian Math PhD News harvester for GitHub Actions.
 * Uses local Tesseract OCR (ara+fra) + OCR.space API + PDF text extraction.
 */
import { runDzHarvest, newsCol } from "../src/lib/dz-news/harvest";
import { SOURCE_WILAYA } from "../src/lib/dz-news/sources";

async function main() {
  const deadlineMs = Number(process.env.DZ_NEWS_DEADLINE_MS || 180_000);
  const maxAnalyses = Number(process.env.DZ_NEWS_MAX_ANALYSES || 120);
  const report = await runDzHarvest(deadlineMs, maxAnalyses);
  const col = await newsCol();
  for (const [id, w] of Object.entries(SOURCE_WILAYA)) {
    await col.updateMany({ sourceId: id, wilaya: { $exists: false } }, { $set: { wilaya: w } });
  }
  const visible = await col.countDocuments({ hidden: false });
  console.log(JSON.stringify({ added: report.added, visible, ms: report.ms }));
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
