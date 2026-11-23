// Integration smoke test against the deployed CMS. Uses an isolated temporary editor
// and document; runs before enabling scheduled website builds.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const origin = process.env.STRAPI_URL;
const admin = process.env.STRAPI_ADMIN_TOKEN;
const reader = process.env.STRAPI_TOKEN;
if (!origin || !admin || !reader) throw new Error('CMS URL, admin session and reader token required');
async function request(path, token, method = 'GET', body) {
  const response = await fetch(new URL(path, origin), {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${await response.text()}`);
  if (response.status === 204) return null;
  return response.json();
}

const suffix = randomUUID().slice(0, 8);
const created = await request('/admin/users', admin, 'POST', {
  email: `cms-test-${suffix}@xheal.ai`, firstname: 'CMS', lastname: 'Verification', roles: ['2'],
});
const registered = await request('/admin/register', '', 'POST', {
  registrationToken: created.data.registrationToken,
  userInfo: { firstname: 'CMS', lastname: 'Verification', password: `${randomUUID()}Aa1!` },
});
const editor = registered.data.token;
const slug = `cms-verification-${suffix}`;
const published = () => request(`/api/articles?status=published&filters[slug][$eq]=${slug}`, reader);
const path = '/content-manager/collection-types/api::article.article';
try {
  const forbidden = await fetch(new URL('/admin/users', origin), { headers: { Authorization: `Bearer ${editor}` } });
  assert.equal(forbidden.status, 403, 'Editor cannot administer accounts');
  const document = await request(path, editor, 'POST', {
    title: 'CMS verification (temporary)', slug, content: '## Verification\n\nDraft and publishing test.', excerpt: 'Temporary verification.', date: '2026-11-23', language: 'en', readingTime: 1,
  });
  const id = document.data?.documentId || document.documentId;
  assert.ok(id, 'Editor can create an article');
  try {
    assert.equal((await published()).data.length, 0, 'Draft must not appear in published API');
    await request(`${path}/${id}/actions/publish`, editor, 'POST', {});
    assert.equal((await published()).data.length, 1, 'Published article is readable by website token');
    await request(`${path}/${id}`, editor, 'PUT', { title: 'Changed draft title' });
    assert.equal((await published()).data[0].title, 'CMS verification (temporary)', 'Draft edits must not leak into published content');
    await request(`${path}/${id}/actions/publish`, editor, 'POST', {});
    assert.equal((await published()).data[0].title, 'Changed draft title');
    await request(`${path}/${id}/actions/unpublish`, editor, 'POST', {});
    assert.equal((await published()).data.length, 0, 'Unpublished article must disappear from published API');
  } finally {
    await request(`${path}/${id}`, admin, 'DELETE');
  }
  console.log('Editor role, draft isolation, publish, republish and unpublish verified.');
} finally {
  await request(`/admin/users/${created.data.id}`, admin, 'DELETE');
}
