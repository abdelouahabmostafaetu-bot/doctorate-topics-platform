import test from 'node:test';
import assert from 'node:assert/strict';
import { algeriaDay, activeMilliseconds, changesForHeartbeat } from '../src/lib/analytics/calculations.ts';
import { authConfig } from '../src/auth.config.ts';

test('analytics day changes at midnight in Algeria, not UTC', () => {
  assert.equal(algeriaDay(new Date('2026-12-08T22:59:59Z')), '2026-12-08');
  assert.equal(algeriaDay(new Date('2026-12-08T23:00:00Z')), '2026-12-09');
});
test('only continuous bounded heartbeat gaps count as active time', () => {
  const now = new Date('2026-12-08T00:01:00Z');
  assert.equal(activeMilliseconds(new Date(now.getTime() - 30_000), now, true), 30_000);
  assert.equal(activeMilliseconds(new Date(now.getTime() - 46_000), now, true), 0);
  assert.equal(activeMilliseconds(new Date(now.getTime() - 30_000), now, false), 0);
  assert.equal(activeMilliseconds(undefined, now, true), 0);
  assert.equal(activeMilliseconds(new Date(now.getTime() + 1), now, true), 0);
});
test('analytics endpoint is public, but private mode takes priority', () => {
  const check = () => authConfig.callbacks.authorized({auth:null, request:{nextUrl:new URL('https://example.test/api/site-analytics'),method:'POST'}});
  const before = process.env.PRIVATE_SITE_MODE;
  try {
    delete process.env.PRIVATE_SITE_MODE;
    assert.equal(check(), true);
    process.env.PRIVATE_SITE_MODE = 'true';
    assert.equal(check().status, 401);
  } finally { if (before === undefined) delete process.env.PRIVATE_SITE_MODE; else process.env.PRIVATE_SITE_MODE = before; }
});

test('repeated heartbeat is not a new visitor or visit; a new session is a visit', () => {
  const now = new Date('2026-12-08T00:01:00Z');
  assert.deepEqual(changesForHeartbeat(null, 'a', now, false), {unique:1, visits:1, activeMs:0});
  const old = {lastSeen:new Date(now.getTime()-30_000), sessions:['a']};
  assert.deepEqual(changesForHeartbeat(old, 'a', now, true), {unique:0, visits:0, activeMs:30_000});
  assert.deepEqual(changesForHeartbeat(old, 'b', now, false), {unique:0, visits:1, activeMs:0});
  assert.equal(changesForHeartbeat({...old, sessions:Array.from({length:100}, (_,i)=>String(i))}, 'new', now, true).visits, 0);
});
