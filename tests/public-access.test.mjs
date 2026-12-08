import test from 'node:test';
import assert from 'node:assert/strict';
import { isPublicReadRequest } from '../src/lib/public-access.ts';

test('only the intended page reads are public', () => {
  for (const path of ['/', '/search', '/about', '/privacy', '/privacy-policy', '/topics/example', '/topics/example/']) {
    assert.equal(isPublicReadRequest(path, 'GET'), true, path);
    assert.equal(isPublicReadRequest(path, 'HEAD'), true, path);
    assert.equal(isPublicReadRequest(path, 'POST'), false, path);
  }
  for (const path of ['/admin', '/admin/topics/new', '/account', '/me', '/notes', '/api/admin/users', '/api/topics/a/document', '/private/closed', '/topics/a/extra', '/search-private']) {
    assert.equal(isPublicReadRequest(path, 'GET'), false, path);
  }
});
