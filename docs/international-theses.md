# International undergraduate mathematics theses

The separate `/international-theses` catalog uses OpenAIRE Graph metadata, limited to records explicitly tagged `Bachelor thesis` or `Master thesis` and `0101 mathematics`. Doctoral and conflicting degree classifications are excluded. Classification is based on third-party metadata and may contain errors. Country is associated with the institution if unambiguous, otherwise with the repository and labeled accordingly; records without an unambiguous country are skipped. Subject branches are approximate title-based classifications.

Only OPEN matching-degree-instance links are listed. The site does not copy or upload the actual works; users visit the original source. The presence of an explicitly named PDF link does not guarantee the document will remain accessible. OpenAIRE metadata must be attributed; the rights to documents are separate.

## Initial setup and automatic updates

Set the existing production `DATABASE_URL` as a GitHub Actions repository secret with access to the same MongoDB database as the site. No Appwrite key or new secret is needed. Run **Harvest international undergraduate mathematics theses** from Actions once; it also runs daily. GitHub Actions must be enabled. The job advances a saved OpenAIRE cursor across runs (up to 30 pages per run), so the initial full scan may take several days. Concurrent runs are serialized. After completing a scan, the next starts from the beginning. Errors do not advance the cursor for the failed page. Records are updated idempotently. OpenAIRE's rate limits and availability apply; inspect the workflow status if it fails.

Local preview without writes: `pnpm exec tsx scripts/harvest-international-theses.ts --dry-run --max-pages=2`. Real run: `pnpm exec tsx scripts/harvest-international-theses.ts` with `DATABASE_URL` set. Use `--degree=master` for the independent master scan. Each degree has a separate cursor and reconciliation scope, so one scan cannot hide the other. It creates indexes and uses `international_bachelor_theses` and `international_thesis_harvest_state`, without modifying the Algerian collection. To trigger this manually and securely use GitHub Actions rather than putting credentials in shell history.

The **Harvest international mathematics master theses** workflow runs separately every day and can also be dispatched manually. Both workflows use the same database secret and collection. Existing rows without a degree field are treated as bachelor records.
