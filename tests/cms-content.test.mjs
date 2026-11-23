import test from 'node:test';
import assert from 'node:assert/strict';
import { collection, renderContent } from '../scripts/fetch-cms.mjs';

test('editor content renders markdown but strips executable HTML', () => {
  const rendered = renderContent('## A useful heading\n\nHello **world**.\n\n<script>alert(1)</script><img src="/uploads/image.png" onerror="alert(1)"><a href="javascript:alert(1)">link</a>');
  assert.match(rendered, /<h2>A useful heading<\/h2>/);
  assert.match(rendered, /<strong>world<\/strong>/);
  assert.match(rendered, /src="\/uploads\/image.png"/);
  assert.doesNotMatch(rendered, /script|onerror|javascript:/);
});

test('existing article gallery markers survive content sanitization', () => {
  const rendered = renderContent('<h2>Gallery</h2>\n<!--blog-image-slider-->\n<!--blog-media:demo-->');
  assert.match(rendered, /<!--blog-image-slider-->/);
  assert.match(rendered, /<!--blog-media:demo-->/);
});

test('a failed CMS request stops the build instead of silently dropping articles', async () => {
  await assert.rejects(collection('articles', async () => ({ ok: false, status: 503 })), /503/);
});
