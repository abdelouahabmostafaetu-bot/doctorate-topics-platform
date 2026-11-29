import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReviewStats } from '../src/lib/review-stats.ts';
const exam = (slug, year, ...tags) => ({ slug, year, examNumber: 1, problems: tags.map((t) => ({ tags: t })) });

test('counts a topic once per exam and merges spacing/case', () => {
  const r = buildReviewStats([
    exam('a', 2020, ['Sobolev  spaces'], ['sobolev spaces ']),
    exam('b', 2021, ['Sobolev spaces']),
    exam('c', 2022, ['Other']),
    exam('d', 2023, []),
  ]);
  assert.equal(r.taggedCount, 3);
  assert.equal(r.untaggedCount, 1);
  assert.equal(r.topics.length, 1);
  assert.equal(r.topics[0].exams.length, 2);
  assert.deepEqual(r.topics[0].years, [2020, 2021]);
});
test('fewer than 3 tagged exams gives no ranking', () => {
  const r = buildReviewStats([exam('a', 2020, ['x']), exam('b', 2021, ['x']), exam('c', 2022, [' '])]);
  assert.equal(r.enough, false);
  assert.deepEqual(r.topics, []);
});
test('returns at most 8 topics, most repeated first', () => {
  const many = Array.from({ length: 10 }, (_, i) => `t${i}`);
  const r = buildReviewStats([exam('a', 2020, many), exam('b', 2021, many), exam('c', 2022, ['t9'])]);
  assert.equal(r.topics.length, 8);
  assert.equal(r.topics[0].label, 't9');
});
