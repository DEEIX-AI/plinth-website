import { readdir, rm, writeFile } from "node:fs/promises";
import { sep } from "node:path";

// Remove local OS metadata from the static export while keeping public docs,
// search index, and docs sitemap ready for Cloudflare Assets deployment.
await rm(new URL("../out/.DS_Store", import.meta.url), { recursive: true, force: true });

// A wildcard would also cache a 404 for a missing chunk across deployments.
// Workers accepts up to 100 header rules. Extra files retain normal revalidation.
const staticRoot = new URL("../out/_astro/", import.meta.url);
const files = (await readdir(staticRoot, { recursive: true }))
  .filter((path) => /\.(js|css|woff2|svg)$/.test(path))
  .sort();
const headers = files.slice(0, 100).map((path) =>
  `/_astro/${path.split(sep).join("/")}\n  Cache-Control: public, max-age=31536000, immutable\n`,
);
await writeFile(new URL("../out/_headers", import.meta.url), headers.join("\n"));
