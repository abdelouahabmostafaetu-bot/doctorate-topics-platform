import { randomUUID } from "node:crypto";
import { internationalClient, internationalCol } from "../src/lib/international-theses/db";
import { normalizeRecord } from "../src/lib/international-theses/normalize";

const ENDPOINT = "https://api.openaire.eu/graph/v4/research-products";
const degree = process.argv.includes("--degree=master") ? "master" : "bachelor";
const FILTER = `type:publication,instances.type:${degree === "master" ? "Master thesis" : "Bachelor thesis"},fos:0101 mathematics`;
const stateId = degree === "master" ? "openaire-master-v1" : "openaire-v1";
const dry = process.argv.includes("--dry-run");
// One-off backfill: insert newly eligible records from the beginning without
// changing the normal cursor, overwriting existing rows, or reconciling data.
const backfill = process.argv.includes("--backfill");
const arg = process.argv.find(x => x.startsWith("--max-pages="));
const maxPages = Math.max(1, Math.min(30, Number(arg?.split("=")[1]) || 30));
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
type State = { _id: string; cursor: string; cycle: string; startedAt: Date; pages: number; lastCompletedAt?: Date };
let activeClient: Awaited<ReturnType<typeof internationalClient>> | null = null;
async function main() {
  const client = dry ? null : await internationalClient();
  activeClient = client;
  const col = dry ? null : await internationalCol();
  const states = client?.db().collection<State>("international_thesis_harvest_state");
  if (col) {
    await col.createIndex({ visible: 1, country: 1, year: -1 });
    await col.createIndex({ visible: 1, country: 1, university: 1 });
    await col.createIndex({ visible: 1, cycle: 1 });
  }
  const existingState = await states?.findOne({ _id: stateId });
  if (backfill && !dry && !existingState) throw new Error("Run the normal harvest first, then backfill");
  let state = existingState || { _id: stateId, cursor: "*", cycle: randomUUID(), startedAt: new Date(), pages: 0 };
  if (backfill) state = { ...state, cursor: "*", pages: 0 };
  let accepted = 0, seen = 0, inserted = 0;
  for (let n = 0; n < maxPages; n++) {
    const url = new URL(ENDPOINT);
    url.searchParams.set("filter", FILTER); url.searchParams.set("page_size", "100"); url.searchParams.set("sort", "publicationDate:desc"); url.searchParams.set("cursor", state.cursor);
    const response = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`OpenAIRE returned ${response.status}; cursor retained for next run`);
    const data = await response.json();
    if (!Array.isArray(data.results) || !data.header || typeof data.header.numFound !== "number") throw new Error("Unexpected OpenAIRE response; cursor retained");
    const operations: Parameters<NonNullable<typeof col>["bulkWrite"]>[0] = [];
    for (const record of data.results) {
      seen++;
      const mapped = normalizeRecord(record, state.cycle, degree);
      if (mapped) { accepted++; const { _id, ...fields } = mapped; operations.push({ updateOne: { filter: { _id }, update: backfill ? { $setOnInsert: fields } : { $set: fields }, upsert: true } }); }
      else if (!backfill && typeof record?.id === "string" && record.id.length <= 300) operations.push({ updateOne: { filter: { _id: record.id }, update: { $set: { visible: false, cycle: state.cycle, updatedAt: new Date() } }, upsert: false } });
    }
    if (col && operations.length) inserted += (await col.bulkWrite(operations, { ordered: true })).upsertedCount;
    const next = data.header.nextCursor;
    const finished = data.results.length === 0 || !next || next === state.cursor;
    if (finished) {
      // Never reconcile against an empty or malformed first page.
      if (!backfill && col && state.pages > 0 && data.results.length === 0) {
        const scope = degree === "master" ? { degree: "master" as const } : { $or: [{ degree: "bachelor" as const }, { degree: { $exists: false } }] };
        await col.updateMany({ visible: true, cycle: { $ne: state.cycle }, ...scope }, { $set: { visible: false } });
      }
      state = { _id: state._id, cursor: "*", cycle: randomUUID(), startedAt: new Date(), pages: 0, lastCompletedAt: new Date() };
      if (states && !backfill) await states.replaceOne({ _id: state._id }, state, { upsert: true });
      console.log("Scan complete"); break;
    }
    if (typeof next !== "string") throw new Error("Invalid cursor");
    state = { ...state, cursor: next, pages: state.pages + 1 };
    if (states && !backfill) await states.replaceOne({ _id: state._id }, state, { upsert: true });
    if (n + 1 < maxPages) await sleep(2200);
  }
  console.log(`${degree}: scanned ${seen} records; ${accepted} eligible. ${dry ? "Dry run, no writes." : backfill ? `Backfill inserted ${inserted} new records; normal cursor unchanged.` : "Progress saved."}`);
}
main().finally(async () => { await activeClient?.close(); }).catch(e => { console.error(e instanceof Error ? e.message : "Harvest failed"); process.exitCode = 1; });
