import test from 'node:test';
import assert from 'node:assert/strict';
import { competitionAssetId, mayCacheCompetitionAsset } from '../src/lib/competition-pdf.ts';
const edition = {published: true, officialProblemsUrl:'https://example.edu/archive'};
const pdf = {url:'https://example.edu/test.pdf', format:'pdf', source:'declared'};
test('asset identifiers are stable and do not expose a URL', () => {
  assert.match(competitionAssetId(pdf.url), /^[a-f0-9]{64}$/);
  assert.equal(competitionAssetId(pdf.url), competitionAssetId(pdf.url));
  assert.notEqual(competitionAssetId(pdf.url), competitionAssetId(pdf.url + '?v=2'));
});
test('link-only, unpublished and non-PDF editions never enter the cache', () => {
  assert.equal(mayCacheCompetitionAsset({...edition, mirrorPolicy:'link-only'}, pdf), false);
  assert.equal(mayCacheCompetitionAsset({...edition, published:false}, pdf), false);
  assert.equal(mayCacheCompetitionAsset(edition, {...pdf, format:'external'}), false);
  assert.equal(mayCacheCompetitionAsset(edition, pdf), true);
});
test('discovered documents must share the configured archive hostname', () => {
  assert.equal(mayCacheCompetitionAsset(edition, {...pdf, source:'discovered'}), true);
  assert.equal(mayCacheCompetitionAsset(edition, {...pdf, source:'discovered', url:'https://other.example/test.pdf'}), false);
  assert.equal(mayCacheCompetitionAsset({...edition, officialProblemsUrl:undefined}, {...pdf, source:'discovered'}), false);
});
