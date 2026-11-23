// Run with node --experimental-strip-types and a temporary full-access token.
// Existing documents are skipped: this never overwrites an editor's changes.
import { getBlogPosts, blogCategories } from '../src/data/blog-posts.ts';
import { isoDate } from '../src/lib/llms.ts';

const origin = process.env.STRAPI_URL;
const token = process.env.STRAPI_TOKEN;
if (!origin || !token) throw new Error('STRAPI_URL and STRAPI_TOKEN are required');

async function request(path, data) {
  const response = await fetch(new URL(`/api/${path}`, origin), {
    method: data ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify({ data }) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`CMS ${path}: ${response.status} ${await response.text()}`);
  return response.json();
}

async function ensure(type, field, value, data) {
  const found = await request(`${type}?filters[${field}][$eq]=${encodeURIComponent(value)}`);
  if (found.data.length) return found.data[0];
  return (await request(type, data)).data;
}

const categories = new Map();
for (const category of blogCategories) {
  categories.set(category.slug, await ensure('categories', 'slug', category.slug, { name: category.label, slug: category.slug, description: category.description }));
}

for (const language of ['en', 'bg']) {
  for (const post of getBlogPosts(language)) {
    const author = await ensure('authors', 'name', post.author.name, { name: post.author.name, role: post.author.role });
    const slug = language === 'bg' ? `${post.slug}-bg` : post.slug;
    await ensure('articles', 'slug', slug, {
      title: post.title,
      slug,
      language,
      content: post.content,
      excerpt: post.excerpt,
      imageAlt: post.imageAlt || post.title,
      date: isoDate(post.date),
      seoTitle: post.seoTitle,
      metaDescription: post.metaDescription,
      featured: post.featured || false,
      readingTime: post.readingTime,
      author: author.documentId,
      category: categories.get(post.category)?.documentId,
      // Preserve special galleries, media, review attribution and existing local assets.
      legacy: post,
    });
    console.log(`Imported ${language}/${post.slug}`);
  }
}
console.log('Import completed. REST creates published documents by default; verify counts before enabling the website integration.');
