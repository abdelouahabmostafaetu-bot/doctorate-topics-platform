import assert from 'node:assert/strict';
import test from 'node:test';
import { getOfficialTransferDocument, getTopicDocument, getProxyDocumentCandidates } from '../src/lib/topic-document.ts';

const stale = 'https://doctoratelectures.blob.core.windows.net/lectures/old.pdf';
const official = 'https://cst.temple.edu/sites/cst/files/AlgebraFall2024.pdf';
const topic = (source, files = []) => ({ source, files });

test('official source is selected even when an old cached file exists', () => {
  const value = topic(official, [{kind:'exam_pdf', url:stale}]);
  assert.equal(getOfficialTransferDocument(value), official);
  assert.equal(getTopicDocument(value), stale); // Do not change existing reader behaviour.
  assert.deepEqual(getProxyDocumentCandidates(value), [official, stale]);
  assert.deepEqual(getProxyDocumentCandidates(topic('not a URL', [{kind: 'exam_pdf', url: stale}])), [stale]);
  assert.deepEqual(getProxyDocumentCandidates(topic('https://evil.example/a.pdf')), []);
});
test('never transfer old platform storage as an official source', () => {
  assert.equal(getOfficialTransferDocument(topic(stale)), null);
});
test('reject an unapproved host and misleading userinfo', () => {
  assert.equal(getOfficialTransferDocument(topic('https://evil.example/file.pdf')), null);
  assert.equal(getOfficialTransferDocument(topic('https://cst.temple.edu@evil.example/a.pdf')), null);
});
test('reject HTTP, HTML, arbitrary text, and nonstandard ports', () => {
  for (const url of ['http://cst.temple.edu/a.pdf','https://cst.temple.edu/page','not a link','https://cst.temple.edu:8443/a.pdf']) {
    assert.equal(getOfficialTransferDocument(topic(url)), null);
  }
});
test('accept approved Google Drive direct download URL', () => {
  const url='https://drive.google.com/uc?id=Ab_123-456';
  assert.equal(getOfficialTransferDocument(topic(url)),url);
});
test('uses METU official PDF instead of the old Azure copy for transfer and fallback', () => {
  const url='https://math.metu.edu.tr/sites/math.metu.edu.tr/files/past-preliminary-exams/alg1/preliminary_alg._i-2023.pdf';
  assert.equal(getOfficialTransferDocument(topic(url, [{kind:'exam_pdf',url:stale}])),url);
  assert.equal(getOfficialTransferDocument(topic('https://math.metu.edu.tr.evil.example/a.pdf')),null);
});
test('finds an approved exam file when the source is a landing page', () => {
  const value = topic('https://cst.temple.edu/exams', [
    {kind:'exam_pdf', url:stale},
    {kind:'exam_pdf', url:'https://unapproved.example/file.pdf'},
    {kind:'solution_pdf', url:'https://www.mun.ca/solution.pdf'},
    {kind:'exam_pdf', url:official},
  ]);
  assert.equal(getOfficialTransferDocument(value), official);
  assert.deepEqual(getProxyDocumentCandidates(value), [official, stale]);
});
test('keeps unique approved candidates in order and Azure last', () => {
  const second='https://www.mun.ca/exam.pdf';
  const value=topic(official, [
    {kind:'exam_pdf',url:stale},
    {kind:'exam_pdf',url:second},
    {kind:'exam_pdf',url:official},
    {kind:'exam_pdf',url:'https://www.mun.ca.evil.example/file.pdf'},
  ]);
  assert.deepEqual(getProxyDocumentCandidates(value), [official, second, stale]);
  assert.equal(getOfficialTransferDocument(topic('https://evil.example/a.pdf', [{kind:'solution_pdf', url:official}])),null);
});
