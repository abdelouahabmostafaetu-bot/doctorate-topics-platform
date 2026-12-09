import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRecord, countryFlag } from '../src/lib/international-theses/normalize.ts';
const base = () => ({ id:'source-1', mainTitle:'Linear algebra', publicationDate:'2023-01-01', authors:[{ fullName:'Researcher' }], subjects:[{subject:{scheme:'FOS',value:'0101 mathematics'}}], organizations:[{legalName:'Example University',countries:[{code:'FR'}]}], instances:[{type:'Bachelor thesis',accessRight:{label:'OPEN'},urls:['https://example.edu/item/123','https://example.edu/paper.pdf']}] });
test('accepts clearly classified open undergraduate mathematics and country', () => { const r=normalizeRecord(base(),'cycle'); assert.equal(r.country,'FR'); assert.equal(r.university,'Example University'); assert.equal(r.branch,'algebra'); assert.match(r.pdfUrl,/paper.pdf/); assert.equal(r.year,2023); assert.equal(countryFlag('FR'),'🇫🇷'); });
test('excludes postgraduate conflicts and non-math', () => { const r=base(); r.instances.push({type:'Doctoral thesis'}); assert.equal(normalizeRecord(r,'x'),null); const m=base(); m.instances[0].type='Master thesis'; assert.equal(normalizeRecord(m,'x'),null); const n=base(); n.subjects=[]; assert.equal(normalizeRecord(n,'x'),null); });
test('excludes ambiguous, Algerian or unknown country and private records', () => { const r=base(); r.organizations[0].countries.push({code:'US'}); assert.equal(normalizeRecord(r,'x'),null); const d=base(); d.organizations[0].countries=[{code:'DZ'}]; assert.equal(normalizeRecord(d,'x'),null); const u=base(); u.organizations=[]; assert.equal(normalizeRecord(u,'x'),null); const p=base(); p.instances[0].accessRight.label='RESTRICTED'; assert.equal(normalizeRecord(p,'x'),null); });
test('labels country when only repository is known', () => { const r=base(); r.organizations=[]; r.countries=[{code:'ES'}]; const result=normalizeRecord(r,'x'); assert.equal(result.countryBasis,'repository'); assert.equal(result.country,'ES'); assert.equal(result.university,null); });
test('rejects unsafe URLs and preserves no implied PDF', () => { const r=base(); r.instances[0].urls=['javascript:alert(1)','https://localhost/x','http://example.com/x']; assert.equal(normalizeRecord(r,'x'),null); r.instances[0].urls=['https://example.edu/item']; assert.equal(normalizeRecord(r,'x').pdfUrl,null); });

test('accepts masters separately while excluding doctorate and conflicting degrees', () => { const m=base(); m.instances[0].type='Master thesis'; assert.equal(normalizeRecord(m,'cycle','master').degree,'master'); assert.equal(normalizeRecord(m,'cycle'),null); m.instances.push({type:'Doctoral thesis'}); assert.equal(normalizeRecord(m,'cycle','master'),null); const both=base(); both.instances.push({type:'Master thesis'}); assert.equal(normalizeRecord(both,'cycle','master'),null); assert.equal(normalizeRecord(both,'cycle','bachelor'),null); });

test('enriches missing country only for the verified Spanish national aggregator', () => {
 const r=base(); r.organizations=[]; r.instances[0].hostedBy={key:'openaire____::4cb2a3eb94033446c37331f60fad0847'};
 assert.equal(normalizeRecord(r,'x').country,'ES'); assert.equal(normalizeRecord(r,'x').countryBasis,'aggregator');
 r.instances[0].hostedBy={key:'other'}; assert.equal(normalizeRecord(r,'x'),null);
});
test('does not infer when two source providers or conflicting countries are present', () => {
 const r=base(); r.organizations=[]; r.instances[0].hostedBy={key:'openaire____::4cb2a3eb94033446c37331f60fad0847'};
 r.instances.push({type:'Bachelor thesis',hostedBy:{key:'other'}}); assert.equal(normalizeRecord(r,'x'),null);
 r.instances.pop(); r.countries=[{code:'US'},{code:'FR'}]; assert.equal(normalizeRecord(r,'x'),null);
});
