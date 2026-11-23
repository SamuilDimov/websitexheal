import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const root = new URL('../', import.meta.url);
const origin = process.env.STRAPI_URL;
const token = process.env.STRAPI_TOKEN;

export async function collection(path, fetcher = fetch) {
  const entries = [];
  for (const page of Array.from({ length: 10000 }, (_, index) => index + 1)) {
    const url = new URL(`/api/${path}`, origin || 'https://cms.xheal.ai');
    url.searchParams.set('pagination[page]', String(page));
    url.searchParams.set('pagination[pageSize]', '100');
    const response = await fetcher(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`CMS ${url.pathname} returned ${response.status}`);
    const result = await response.json();
    if (!Array.isArray(result.data) || !Number.isInteger(result.meta?.pagination?.pageCount)) throw new Error('Invalid CMS pagination response');
    entries.push(...result.data);
    if (page >= result.meta.pagination.pageCount) return entries;
  }
  throw new Error('CMS pagination exceeded limit');
}

export function renderContent(content) {
  const { marked } = require('marked');
  const sanitize = require('sanitize-html');
  // Keep the site's existing gallery markers while sanitizing editor-supplied HTML.
  const markers = [];
  const input = content.replace(/<!--blog-(?:image-slider|media:[a-z0-9-]+)-->/g, (marker) => {
    markers.push(marker);
    return `<div data-cms-marker="${markers.length - 1}"></div>`;
  });
  const html = sanitize(marked.parse(input), {
    allowedTags: [...sanitize.defaults.allowedTags, 'img', 'video', 'source', 'figure', 'figcaption', 'details', 'summary'],
    allowedAttributes: {
      ...sanitize.defaults.allowedAttributes,
      '*': ['class', 'id'],
      div: ['class', 'id', 'data-cms-marker'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      video: ['src', 'poster', 'controls', 'muted', 'playsinline', 'loop', 'autoplay', 'preload'],
      source: ['src', 'type'],
      a: ['href', 'target', 'rel', 'title'],
    },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
  });
  return html.replace(/<div data-cms-marker="(\d+)"><\/div>/g, (_, index) => markers[Number(index)] || '');
}

async function main() {
  if (process.env.CMS_FETCHED === 'true') return;
  if (!origin && !token) {
    if (process.env.CMS_REQUIRED === 'true') throw new Error('CMS credentials required for this build');
    console.log('CMS not configured; using checked-in article data.');
    return;
  }
  if (!origin || !token) throw new Error('Both STRAPI_URL and STRAPI_TOKEN are required');
  const articles = await collection('articles?status=published&sort=documentId&populate[cover]=true&populate[author][populate][image]=true&populate[category]=true');
  const categories = await collection('categories?sort=slug');
  const revision = createHash('sha256').update(JSON.stringify({ articles, categories })).digest('hex');
  if (process.argv.includes('--check')) {
    const response = await fetch(new URL('/cms-revision.json', process.env.WEBSITE_ORIGIN), { cache: 'no-store', signal: AbortSignal.timeout(30000) });
    if (!response.ok && response.status !== 404 && response.status !== 403) throw new Error(`Website revision check failed: ${response.status}`);
    const previous = response.ok ? await response.json() : {};
    const changed = previous.revision !== revision;
    if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, `changed=${changed}\n`, { flag: 'a' });
    console.log(`CMS published content changed: ${changed}`);
    return;
  }

  const assets = new Map();
  const images = {};
  async function media(path) {
    if (!path) return undefined;
    const url = new URL(path, origin);
    if (url.origin !== new URL(origin).origin || !url.pathname.startsWith('/uploads/')) throw new Error(`Unsupported CMS media origin/path: ${url.pathname}`);
    if (assets.has(url.href)) return assets.get(url.href);
    const name = url.pathname.split('/').at(-1);
    if (!/^[a-zA-Z0-9_.-]+$/.test(name)) throw new Error('Invalid CMS media filename');
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`CMS media download failed: ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length > 25 * 1024 * 1024) throw new Error('CMS media exceeds 25 MB');
    const local = `/cms-media/${name}`;
    await mkdir(new URL('public/cms-media/', root), { recursive: true });
    await writeFile(new URL(`public${local}`, root), buffer);
    if (/\.(png|jpe?g|webp|avif)$/i.test(name)) {
      const sharp = require('sharp');
      const metadata = await sharp(buffer).metadata();
      const widths = [...new Set([384, 768, 1280, 1920].map((width) => Math.min(width, metadata.width)))];
      const variants = await Promise.all(widths.map(async (width) => {
        const src = `/cms-media/${name.replace(/\.[^.]+$/, '')}-${width}.webp`;
        await sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(new URL(`public${src}`, root).pathname);
        return { src, width };
      }));
      images[local] = { width: metadata.width, height: metadata.height, variants };
    }
    assets.set(url.href, local);
    return local;
  }

  const posts = { en: [], bg: [] };
  for (const article of articles) {
    const locale = article.language || 'en';
    if (!Object.hasOwn(posts, locale)) throw new Error(`Unsupported article language: ${locale}`);
    const legacy = article.legacy || {};
    const slug = locale === 'bg' && article.slug.endsWith('-bg') ? article.slug.slice(0, -3) : article.slug;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid article slug');
    if (posts[locale].some((post) => post.slug === slug)) throw new Error(`Duplicate ${locale} article: ${slug}`);
    if (!article.title || !article.content || !article.excerpt || !Number.isFinite(Date.parse(article.date))) throw new Error(`Incomplete article: ${slug}`);
    const image = await media(article.cover?.url) || legacy.image;
    if (!image) throw new Error(`Article ${slug} needs a cover image`);
    const content = renderContent(article.content);
    const paths = [...new Set([...content.matchAll(/(?:src|poster)="([^"]+)"/g)].map((match) => match[1]).filter((path) => path.startsWith('/uploads/') || path.startsWith(`${origin}/uploads/`)))];
    const replacements = await Promise.all(paths.map(async (path) => [path, await media(path)]));
    const rendered = replacements.reduce((html, [path, local]) => html.replaceAll(path, local), content);
    posts[locale].push({
      ...legacy,
      slug,
      title: article.title,
      content: rendered,
      excerpt: article.excerpt,
      date: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${article.date}T00:00:00Z`)),
      seoTitle: article.seoTitle || undefined,
      metaDescription: article.metaDescription || undefined,
      image,
      imageAlt: article.imageAlt || article.cover?.alternativeText || article.title,
      category: article.category?.slug || legacy.category || 'product-updates',
      author: {
        name: article.author?.name || legacy.author?.name || 'xHeal Team',
        role: article.author?.role || legacy.author?.role || 'xHeal',
        image: await media(article.author?.image?.url) || legacy.author?.image || '/images/xheal-team-avatar.svg',
      },
      readingTime: article.readingTime || Math.max(1, Math.ceil(rendered.replace(/<[^>]+>/g, '').split(/\s+/).length / 200)),
      featured: article.featured,
    });
  }
  await writeFile(new URL('src/data/cms-content.json', root), JSON.stringify({ enabled: true, posts, categories: categories.map((category) => ({ slug: category.slug, label: category.name, description: category.description || '' })) }, null, 2) + '\n');
  await writeFile(new URL('public/cms-revision.json', root), JSON.stringify({ revision }) + '\n');
  await writeFile(new URL('src/data/cms-images.json', root), JSON.stringify(images) + '\n');
  console.log(`Fetched ${articles.length} published articles and copied ${assets.size} CMS assets.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
