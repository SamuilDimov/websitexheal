import { readFile } from 'node:fs/promises';
import { extname, basename } from 'node:path';

const origin = process.env.STRAPI_URL;
const token = process.env.STRAPI_TOKEN;
if (!origin || !token) throw new Error('STRAPI_URL and temporary STRAPI_TOKEN are required');
const headers = { Authorization: `Bearer ${token}` };
async function request(path, options = {}) {
  const response = await fetch(new URL(`/api/${path}`, origin), { ...options, headers: { ...headers, ...options.headers }, signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
  return response.json();
}
const files = new Map();
async function upload(path) {
  if (files.has(path)) return files.get(path);
  const root = new URL('../public/', import.meta.url);
  const url = new URL(path.replace(/^\//, ''), root);
  if (!url.href.startsWith(root.href)) throw new Error('Media must be under public/');
  const type = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml' }[extname(path)];
  if (!type) throw new Error(`Unsupported media: ${path}`);
  const form = new FormData();
  form.set('files', new Blob([await readFile(url)], { type }), basename(path));
  const [file] = await request('upload', { method: 'POST', body: form });
  files.set(path, file.id);
  return file.id;
}
const { data } = await request('articles?status=published&pagination[pageSize]=100&populate[cover]=true&populate[author][populate][image]=true');
for (const article of data) {
  if (!article.cover && article.legacy?.image) {
    await request(`articles/${article.documentId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { cover: await upload(article.legacy.image) } }) });
  }
  if (article.author && !article.author.image && article.legacy?.author?.image) {
    await request(`authors/${article.author.documentId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { image: await upload(article.legacy.author.image) } }) });
  }
  console.log(`Media ready: ${article.slug}`);
}
