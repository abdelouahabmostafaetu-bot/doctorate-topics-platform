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

test('outlook favours recent topics and stays inside (0, 1)', async () => {
  const { outlookScores } = await import('../src/lib/review-stats.ts');
  const s = outlookScores([exam('a', 2018, ['old']), exam('b', 2019, ['old']), exam('c', 2024, ['new']), exam('d', 2025, ['new'])]);
  assert.ok(s.get('new') > s.get('old'));
  for (const v of s.values()) assert.ok(v > 0 && v < 1);
  // weights: 1 + 0.5^(1/3) over total, with a Beta(1,1) prior
  const w = [7, 6, 1, 0].map((age) => 0.5 ** (age / 3));
  assert.ok(Math.abs(s.get('new') - (w[2] + w[3] + 1) / (w.reduce((x, y) => x + y) + 2)) < 1e-12);
});
test('trend needs enough exams on both sides', async () => {
  const { topicTrend } = await import('../src/lib/review-stats.ts');
  const old = [2018, 2019, 2020].map((y) => exam('o' + y, y, ['a']));
  const recent = [2023, 2024, 2025].map((y) => exam('r' + y, y, ['b']));
  assert.equal(topicTrend([...old, ...recent], 'a'), 'absent');
  assert.equal(topicTrend([...old, ...recent], 'b'), 'up');
  assert.equal(topicTrend(recent, 'b'), 'unknown');
});
test('backtest only uses earlier years', async () => {
  const { backtest } = await import('../src/lib/review-stats.ts');
  const past = [2018, 2019, 2020].map((y) => exam('p' + y, y, ['a']));
  const r = backtest([...past, exam('n', 2021, ['unseen'])]);
  assert.deepEqual(r, { model: 0, simple: 0, exams: 1, years: [2021] });
  assert.equal(backtest([...past, exam('n', 2021, ['a'])]).model, 100);
  assert.equal(backtest(past), null);
});
test('links need two shared exams', async () => {
  const { topicLinks } = await import('../src/lib/review-stats.ts');
  const r = buildReviewStats([exam('a', 2020, ['x', 'y']), exam('b', 2021, ['x', 'y', 'z']), exam('c', 2022, ['x', 'z'])]);
  const links = topicLinks(r.topics);
  assert.equal(links.length, 2);
  assert.ok(links.every((l) => l.count === 2 && Math.abs(l.jaccard - 2 / 3) < 1e-9));
});
