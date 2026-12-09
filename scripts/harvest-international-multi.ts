import { randomUUID } from "node:crypto";
import type { Collection } from "mongodb";
import { internationalClient, internationalCol } from "../src/lib/international-theses/db";
import type { InternationalThesis } from "../src/lib/international-theses/normalize";
import {
  harvestHal,
  harvestOaiRepo,
  harvestOpenAlexCountry,
} from "../src/lib/international-theses/harvesters";
import {
  INTERNATIONAL_OAI_REPOS,
  OPENALEX_TARGET_COUNTRIES,
} from "../src/lib/international-theses/sources";

const argVal = (prefix: string) => process.argv.find(a => a.startsWith(prefix))?.slice(prefix.length);
const source = argVal("--source=") || "all";
const dry = process.argv.includes("--dry-run");
const perCountry = Math.max(10, Math.min(200, Number(argVal("--per-country=")) || 50));
const openAlexPages = Math.max(1, Math.min(5, Number(argVal("--openalex-pages=")) || 1));
const oaiBatch = Math.max(1, Math.min(INTERNATIONAL_OAI_REPOS.length, Number(argVal("--oai-batch=")) || 20));
const oaiPages = Math.max(1, Math.min(3, Number(argVal("--oai-pages=")) || 1));
const halRows = Math.max(100, Math.min(1500, Number(argVal("--hal-rows=")) || 500));
const countriesArg = argVal("--countries=");
const targetCountries = countriesArg
  ? countriesArg.split(",").map(s => s.trim().toUpperCase()).filter(c => /^[A-Z]{2}$/.test(c) && c !== "DZ")
  : OPENALEX_TARGET_COUNTRIES;

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function upsertBatch(col: Collection<InternationalThesis> | null, docs: InternationalThesis[]): Promise<number> {
  if (!col || !docs.length) return 0;
  const ops = docs.map(({ _id, ...fields }) => ({
    updateOne: { filter: { _id }, update: { $set: fields }, upsert: true },
  }));
  const res = await col.bulkWrite(ops, { ordered: false });
  return res.upsertedCount + res.modifiedCount;
}

type MultiState = { _id: string; oaiOffset: number; updatedAt: Date };

async function main() {
  const cycle = `multi-${randomUUID()}`;
  const client = dry ? null : await internationalClient();
  const col = dry ? null : await internationalCol();
  const states = client?.db().collection<MultiState>("international_thesis_harvest_state");

  if (col) {
    await col.createIndex({ visible: 1, country: 1, year: -1 });
    await col.createIndex({ visible: 1, country: 1, university: 1 });
    await col.createIndex({ visible: 1, cycle: 1 });
  }

  let totalAccepted = 0;
  let totalWritten = 0;

  try {
    // 1) HAL / DUMAS (France)
    if (source === "all" || source === "hal") {
      console.log(`[HAL] Harvesting up to ${halRows} French math theses...`);
      const halDocs = await harvestHal(cycle, halRows);
      const written = await upsertBatch(col, halDocs);
      totalAccepted += halDocs.length;
      totalWritten += written;
      console.log(`[HAL] Accepted ${halDocs.length}, written ${written}`);
    }

    // 2) OpenAlex (80+ countries sweep)
    if (source === "all" || source === "openalex") {
      console.log(`[OpenAlex] Sweeping ${targetCountries.length} countries (${perCountry}/page x ${openAlexPages} pages)...`);
      let oaCount = 0;
      let countriesWithHits = 0;
      for (const cc of targetCountries) {
        try {
          const docs = await harvestOpenAlexCountry(cc, cycle, perCountry, openAlexPages);
          if (docs.length) {
            countriesWithHits++;
            oaCount += docs.length;
            const written = await upsertBatch(col, docs);
            totalWritten += written;
          }
        } catch (e) {
          console.warn(`[OpenAlex:${cc}] skipped:`, e instanceof Error ? e.message : e);
        }
        await sleep(180);
      }
      totalAccepted += oaCount;
      console.log(`[OpenAlex] Accepted ${oaCount} theses across ${countriesWithHits} countries`);
    }

    // 3) Rotating batch of 105+ curated OAI-PMH university repositories
    if (source === "all" || source === "oai") {
      const prev = await states?.findOne({ _id: "multi-oai-v1" });
      const offset = prev?.oaiOffset ? prev.oaiOffset % INTERNATIONAL_OAI_REPOS.length : 0;
      const batch: typeof INTERNATIONAL_OAI_REPOS = [];
      for (let i = 0; i < oaiBatch; i++) {
        batch.push(INTERNATIONAL_OAI_REPOS[(offset + i) % INTERNATIONAL_OAI_REPOS.length]);
      }
      console.log(`[OAI-PMH] Harvesting batch of ${batch.length}/${INTERNATIONAL_OAI_REPOS.length} repositories (offset=${offset})...`);
      let oaiCount = 0;
      let okRepos = 0;
      // Run 5 repos concurrently to stay fast and polite
      for (let i = 0; i < batch.length; i += 5) {
        const slice = batch.slice(i, i + 5);
        const results = await Promise.all(slice.map(async repo => {
          const res = await harvestOaiRepo(repo, cycle, oaiPages);
          return { repo, ...res };
        }));
        for (const r of results) {
          if (!r.error) okRepos++;
          if (r.records.length) {
            oaiCount += r.records.length;
            const written = await upsertBatch(col, r.records);
            totalWritten += written;
            console.log(`  [OAI:${r.repo.id} (${r.repo.country})] +${r.records.length} math theses (scanned ${r.scanned})`);
          }
        }
      }
      totalAccepted += oaiCount;
      if (states && !dry) {
        await states.replaceOne(
          { _id: "multi-oai-v1" },
          { _id: "multi-oai-v1", oaiOffset: (offset + oaiBatch) % INTERNATIONAL_OAI_REPOS.length, updatedAt: new Date() },
          { upsert: true }
        );
      }
      console.log(`[OAI-PMH] Done: ${okRepos}/${batch.length} repos reachable, ${oaiCount} math theses accepted`);
    }

    console.log(`DONE (${dry ? "dry-run" : "live"}): accepted=${totalAccepted}, written=${totalWritten}`);
  } finally {
    await client?.close();
  }
}

main().catch(e => {
  console.error(e instanceof Error ? e.message : "Multi-source harvest failed");
  process.exitCode = 1;
});
