import test from 'node:test';
import assert from 'node:assert/strict';
import { getCompetitionEdition } from '../src/data/world-competitions.ts';
import { withEgmoArchiveEdition } from '../src/data/egmo-archive.ts';
import { resolveCompetitionAssets } from '../src/lib/competition-archive.ts';
import { isKnownCompetitionPdf, fetchKnownCompetitionPdf } from '../src/lib/competition-source-pdf.ts';

test('verified EGMO archive files are correctly associated with every edition', async () => {
  for (let year=2012;year<=2026;year++) {
    const data=getCompetitionEdition('egmo',year); assert.ok(data);
    const edition=withEgmoArchiveEdition(data.competition,data.edition);
    const assets=await resolveCompetitionAssets(data.competition,edition);
    assert.ok(assets.length>=2); assert.equal(new Set(assets.map(a=>a.url)).size,assets.length);
    for (const asset of assets) {assert.ok(asset.url.startsWith(`https://www.egmo.org/egmos/egmo${year-2011}/`)); assert.equal(isKnownCompetitionPdf(edition,asset),true);}
  }
});
test('direct PDF fetch only allows exact declared assets and refuses restricted editions', async () => {
  const d=getCompetitionEdition('imo',2024); const edition=d.edition;
  const asset=(await resolveCompetitionAssets(d.competition,edition))[0];
  assert.equal(isKnownCompetitionPdf(edition,asset),true);
  for (const a of [{...asset,url:'https://www.imo-official.org/other.pdf'},{...asset,url:'https://evil.example/1.pdf'},{...asset,source:'discovered'}]) assert.equal(isKnownCompetitionPdf(edition,a),false);
  assert.equal(isKnownCompetitionPdf({...edition,mirrorPolicy:'link-only'},asset),false);
  assert.equal(await fetchKnownCompetitionPdf(edition,asset,'bytes=0-4,6-9',()=>{throw Error('must not fetch')}),null);
  let opts; const res=await fetchKnownCompetitionPdf(edition,asset,'bytes=0-4',async(_url,o)=>{opts=o;return new Response('%PDF-',{status:206,headers:{'content-type':'application/pdf','content-range':'bytes 0-4/20','content-length':'5'}})});
  assert.equal(opts.redirect,'error');assert.equal(res.status,206);assert.equal(await res.text(),'%PDF-');
  assert.equal(await fetchKnownCompetitionPdf(edition,asset,null,async()=>new Response('oops',{headers:{'content-type':'text/html'}})),null);
});
