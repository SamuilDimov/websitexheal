const origin = process.env.STRAPI_URL;
const token = process.env.STRAPI_ADMIN_TOKEN;
if (!origin || !token) throw new Error('STRAPI_URL and STRAPI_ADMIN_TOKEN are required');
const url = new URL('/content-manager/content-types/api::article.article/configuration', origin);
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const response = await fetch(url, { headers });
if (!response.ok) throw new Error(`Cannot read editor configuration: ${response.status}`);
const { data } = await response.json();
const config = data.contentType;
for (const metadata of Object.values(config.metadatas)) delete metadata.list.mainField;
config.settings.defaultSortBy = 'date';
config.settings.defaultSortOrder = 'DESC';
config.metadatas.legacy.edit.visible = false;
config.metadatas.legacy.edit.editable = false;
const labels = {
  title: ['Title', 'Article heading shown on the website.'],
  slug: ['URL slug', 'Keep existing slugs unchanged unless a redirect has been arranged.'],
  content: ['Article body', 'Write using the rich-text toolbar or Markdown. Imported articles retain their existing HTML.'],
  excerpt: ['Summary', 'Short introduction shown in article listings.'],
  cover: ['Cover image', 'Upload an image before publishing a new article.'],
  imageAlt: ['Cover image alt text', 'Describe the image for readers using assistive technology.'],
  seoTitle: ['SEO title', 'Optional search title; defaults to the article title.'],
  metaDescription: ['Meta description', 'Optional search description; defaults to the summary.'],
  date: ['Publication date', 'Date shown on the article.'],
  language: ['Language', 'Use en for the current English website. Bulgarian content is retained as an archive.'],
  readingTime: ['Reading time (minutes)', 'Estimated time to read the article.'],
};
for (const [name, [label, description]] of Object.entries(labels)) Object.assign(config.metadatas[name].edit, { label, description });
config.layouts.list = ['title', 'language', 'date', 'updatedAt'];
config.layouts.edit = config.layouts.edit.map((row) => row.filter((field) => field.name !== 'legacy')).filter((row) => row.length);
const saved = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ settings: config.settings, metadatas: config.metadatas, layouts: config.layouts }) });
if (!saved.ok) throw new Error(`Cannot save editor configuration: ${saved.status} ${await saved.text()}`);
console.log('Article editor layout configured.');
