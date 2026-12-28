import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { build } from "vite";

import { ROOT } from "./lib/paths";

interface StaticPage {
  path: string;
  canonical?: string;
  head: string;
  body: string;
}

interface Renderer {
  SITE_ORIGIN: string;
  renderPages(): Iterable<StaticPage>;
}

const output = path.join(ROOT, "dist");
const cache = path.join(ROOT, "node_modules/.tmp");
await mkdir(cache, { recursive: true });
const server = await mkdtemp(path.join(cache, "word-passport-render-"));

try {
  await build({
    build: {
      ssr: "src/app/render-static.tsx",
      outDir: server,
      copyPublicDir: false,
      rolldownOptions: { output: { entryFileNames: "render.mjs" } },
    },
  });

  const renderer = (await import(pathToFileURL(path.join(server, "render.mjs")).href)) as Renderer;
  const template = await readFile(path.join(output, "index.html"), "utf8");
  if (!template.includes("<!-- page-metadata -->") || !template.includes('<div id="root"></div>')) {
    throw new Error("Missing prerender placeholders in the built HTML");
  }

  const urls: string[] = [];
  for (const page of renderer.renderPages()) {
    const relative = page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`;
    const target = path.join(output, relative);
    const html = template
      .replace("<!-- page-metadata -->", () => page.head)
      .replace('<div id="root"></div>', () => `<div id="root">${page.body}</div>`);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, html);
    if (page.canonical) urls.push(page.canonical);
  }

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");
  await writeFile(path.join(output, "sitemap.xml"), sitemap);
  await writeFile(
    path.join(output, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${renderer.SITE_ORIGIN}/sitemap.xml\n`,
  );
  console.log(`Prerendered ${String(urls.length)} canonical pages and the 404 page.`);
} finally {
  await rm(server, { recursive: true, force: true });
}
