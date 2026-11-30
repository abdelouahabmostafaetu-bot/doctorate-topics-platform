import test from 'node:test';
import assert from 'node:assert/strict';
import { getCompetitionEdition } from '../src/data/world-competitions.ts';
import { EGMO_2026_ASSETS, withEgmo2026Edition } from '../src/data/egmo-2026.ts';
import { resolveCompetitionAssets } from '../src/lib/competition-archive.ts';
import { isEgmo2026Pdf, fetchEgmo2026Pdf } from '../src/lib/egmo-2026-pdf.ts';

const first = EGMO_2026_ASSETS[0];
test('EGMO 2026 lists six day/language papers and the official solutions, without discovery or duplicates', async () => {
  const data = getCompetitionEdition('egmo', 2026);
  assert.ok(data);
  const previous = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('Declared assets should not trigger archive discovery'); };
  try {
    const assets = await resolveCompetitionAssets(data.competition, withEgmo2026Edition(data.competition, data.edition));
    assert.equal(assets.length, 7);
    assert.equal(assets[0].url, first.url);
    assert.equal(new Set(assets.map(a => a.url)).size, 7);
    assert.equal(assets.filter(a => a.kind === 'problems').length, 6);
    assert.equal(assets.filter(a => a.kind === 'solutions').length, 1);
  } finally { globalThis.fetch = previous; }
});
test('restricted fallback only accepts declared known 2026 EGMO files', async () => {
  assert.equal(isEgmo2026Pdf('egmo', 2026, first), true);
  assert.equal(isEgmo2026Pdf('egmo', 2025, first), false);
  assert.equal(isEgmo2026Pdf('imo', 2026, first), false);
  for (const asset of [ {...first, url:'https://www.egmo.org/other.pdf'}, {...first, url:'https://evil.example/x.pdf'}, {...first, source:'discovered'} ]) {
    assert.equal(await fetchEgmo2026Pdf(asset, null, () => { throw new Error('must not fetch'); }), null);
  }
});
test('passes a single range and preserves an official PDF partial response', async () => {
  let options;
  const response = await fetchEgmo2026Pdf(first, 'bytes=0-4', async (_url, opts) => {
    options = opts;
    return new Response('%PDF-', {status:206, headers:{'content-type':'application/pdf','content-range':'bytes 0-4/20','content-length':'5'}});
  });
  assert.equal(options.redirect, 'error');
  assert.equal(options.headers.Range, 'bytes=0-4');
  assert.equal(response.status, 206);
  assert.equal(response.headers.get('content-range'), 'bytes 0-4/20');
  assert.equal(await response.text(), '%PDF-');
});
test('rejects invalid ranges, html, oversize and incomplete range responses', async () => {
  assert.equal(await fetchEgmo2026Pdf(first, 'bytes=0-4,10-20', () => { throw new Error('must not fetch'); }), null);
  assert.equal(await fetchEgmo2026Pdf(first, null, async () => new Response('<html/>', {headers:{'content-type':'text/html'}})), null);
  assert.equal(await fetchEgmo2026Pdf(first, null, async () => new Response('x', {headers:{'content-type':'application/pdf','content-length':String(21*1024*1024)}})), null);
  assert.equal(await fetchEgmo2026Pdf(first, 'bytes=0-4', async () => new Response('pdf', {status:206,headers:{'content-type':'application/pdf'}})), null);
  assert.equal(await fetchEgmo2026Pdf(first, null, async () => { throw new Error('network error'); }), null);
});
