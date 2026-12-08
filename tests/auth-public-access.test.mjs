import test from 'node:test';
import assert from 'node:assert/strict';
import { authConfig } from '../src/auth.config.ts';
const authorized = authConfig.callbacks.authorized;
function check(path, method = 'GET', auth = null) {
  return authorized({ auth, request: { nextUrl: new URL(`https://example.test${path}`), method } });
}
function redirect(response, expectedPath) {
  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get('location')).pathname, expectedPath);
}

test('anonymous reads are public but private pages and APIs remain protected', () => {
  for (const path of ['/', '/about', '/privacy', '/privacy-policy', '/search', '/topics/example']) assert.equal(check(path), true, path);
  redirect(check('/account'), '/signin');
  redirect(check('/admin'), '/signin');
  redirect(check('/notes'), '/signin');
  redirect(check('/search', 'POST'), '/signin');
  assert.equal(check('/api/admin/users').status, 401);
  assert.equal(check('/api/topics/example/document').status, 401);
});
test('blocked and ordinary users do not gain privileged access', () => {
  const blocked = { user: { id: 'u', role: 'USER', blocked: true } };
  redirect(check('/privacy', 'GET', blocked), '/signin');
  const user = { user: { id: 'u', role: 'USER' } };
  redirect(check('/admin', 'GET', user), '/');
  assert.equal(check('/api/admin/users', 'GET', user).status, 403);
});
test('private mode still takes precedence over public pages', () => {
  const before = process.env.PRIVATE_SITE_MODE;
  process.env.PRIVATE_SITE_MODE = 'true';
  try { redirect(check('/privacy'), '/private/closed'); assert.equal(check('/api/admin/users').status, 401); }
  finally { if (before === undefined) delete process.env.PRIVATE_SITE_MODE; else process.env.PRIVATE_SITE_MODE = before; }
});
