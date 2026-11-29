import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReviewStats, buildYearStats, wilsonInterval } from '../src/lib/review-stats.ts';
const exam = (slug, year, ...tags) => ({ slug, year, examNumber: 1, examType: 'general', specialtyName: 's', problems: tags.map((t) => ({ tags: t })) });

test('counts a topic once per exam, merges spacing/case, ignores untagged', () => {
  const r = buildReviewStats([
    exam('a', 2020, ['Sobolev  spaces'], ['sobolev spaces ']),
    exam('b', 2021, ['Sobolev spaces']),
    exam('c', 2022, ['Other']),
    exam('d', 2023, []),
  ]);
  assert.equal(r.taggedCount, 3);
  assert.equal(r.untaggedCount, 1);
  assert.equal(r.yearCount, 3);
  assert.equal(r.topics.length, 2);
  assert.equal(r.top.length, 1);
  assert.equal(r.top[0].percent, 67);
  assert.deepEqual(r.top[0].years, [2020, 2021]);
});
test('fewer than 3 tagged exams gives no top topics', () => {
  const r = buildReviewStats([exam('a', 2020, ['x']), exam('b', 2021, ['x']), exam('c', 2022, [' '])]);
  assert.equal(r.enough, false);
  assert.deepEqual(r.top, []);
});
test('keeps all topics but at most 8 top ones', () => {
  const many = Array.from({ length: 10 }, (_, i) => `t${i}`);
  const r = buildReviewStats([exam('a', 2020, many), exam('b', 2021, many), exam('c', 2022, ['t9'])]);
  assert.equal(r.topics.length, 10);
  assert.equal(r.top.length, 8);
  assert.equal(r.top[0].label, 't9');
});
test('Wilson interval', () => {
  assert.deepEqual(wilsonInterval(5, 10), { low: 24, high: 76 });
  assert.deepEqual(wilsonInterval(8, 30), { low: 14, high: 44 });
  assert.deepEqual(wilsonInterval(0, 0), { low: 0, high: 0 });
});
test('year statistics, newest first', () => {
  const rows = buildYearStats([exam('a', 2020, ['x']), exam('b', 2021, [])]);
  assert.deepEqual(rows.map((r) => [r.year, r.general, r.tagged]), [[2021, 1, 0], [2020, 1, 1]]);
});
