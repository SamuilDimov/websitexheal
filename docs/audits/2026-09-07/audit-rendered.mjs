// Read-only audit of the built preview. Run from the repository root after a build.
// PREVIEW_ORIGIN=http://127.0.0.1:4178 node docs/audits/2026-09-07/audit-rendered.mjs
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const origin = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:4178";
const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
const browser = await chromium.launch();
const page = await browser.newPage({ javaScriptEnabled: false });
const pages = [];
try {
  for (const route of routes) {
    const response = await page.goto(`${origin}${route}`, { waitUntil: "domcontentloaded" });
    const data = await page.evaluate(() => {
      const main = document.querySelector("main") ?? document.body;
      const text = main.innerText;
      const images = [...document.images];
      const links = [...main.querySelectorAll("a[href]")].filter((a) => a.origin === location.origin);
      const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')].map((el) => {
        try { return JSON.parse(el.textContent); } catch { return { invalidJson: true }; }
      });
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content ?? null,
        canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
        robots: document.querySelector('meta[name="robots"]')?.content ?? null,
        language: document.documentElement.lang,
        h1: [...document.querySelectorAll("h1")].map((el) => el.innerText),
        headings: [...main.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((el) => ({ level: Number(el.tagName[1]), text: el.innerText })),
        mainWordCount: text.split(/\s+/).filter(Boolean).length,
        opening: text.slice(0, 1300),
        images: {
          total: images.length,
          missingAlt: images.filter((el) => !el.hasAttribute("alt")).map((el) => el.getAttribute("src")),
          emptyAlt: images.filter((el) => el.alt === "").length,
          posters: images.filter((el) => el.hasAttribute("data-device-poster")).map((el) => ({ src: el.getAttribute("src"), alt: el.alt })),
        },
        mainLinks: [...new Set(links.map((el) => el.pathname))],
        questionHeadings: [...main.querySelectorAll("summary,h2,h3")].map((el) => el.innerText).filter((t) => t.includes("?")),
        schemas,
      };
    });
    pages.push({ route, status: response.status(), ...data });
  }
} finally {
  await browser.close();
}

const duplicateGroups = (field) => {
  const groups = new Map();
  for (const row of pages) groups.set(row[field], [...(groups.get(row[field]) ?? []), row.route]);
  return [...groups].filter(([key, group]) => key && group.length > 1).map(([value, routes]) => ({ value, routes }));
};
const summary = {
  pages: pages.length,
  non200: pages.filter((p) => p.status !== 200).map((p) => p.route),
  invalidH1: pages.filter((p) => p.h1.length !== 1).map((p) => p.route),
  invalidCanonical: pages.filter((p) => new URL(p.canonical ?? origin).pathname !== p.route).map((p) => p.route),
  duplicateTitles: duplicateGroups("title"),
  duplicateDescriptions: duplicateGroups("description"),
  missingDescription: pages.filter((p) => !p.description).map((p) => p.route),
  unexpectedNoindex: pages.filter((p) => p.robots?.includes("noindex")).map((p) => p.route),
  missingAlt: pages.filter((p) => p.images.missingAlt.length).map((p) => ({ route: p.route, images: p.images.missingAlt })),
  invalidJsonLd: pages.filter((p) => p.schemas.some((s) => s.invalidJson)).map((p) => p.route),
  withoutMainContentInlinks: pages.filter((p) => p.route !== "/" && !pages.some((s) => s.route !== p.route && s.mainLinks.includes(p.route))).map((p) => p.route),
};
await writeFile(process.env.AUDIT_OUTPUT ?? new URL("./raw/redesign-rendered-audit.json", import.meta.url), JSON.stringify({
  observedAt: new Date().toISOString(), origin, javaScriptEnabled: false, summary, pages,
}, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
