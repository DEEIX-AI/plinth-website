import { readFile, writeFile } from "node:fs/promises";
import { locales, localizedPath } from "../src/lib/languages.ts";

function preloadLinks(html, imports) {
  const modules = new Set();
  function visit(name) {
    if (modules.has(name) || !imports.has(name)) return;
    modules.add(name);
    for (const dependency of imports.get(name)) visit(dependency);
  }

  // Only follow static imports of eager islands. In particular the editor,
  // its Wasm module and any future lazy islands must stay on demand.
  for (const [tag] of html.matchAll(/<astro-island\b[^>]*>/g)) {
    if (!tag.includes(' client="load"')) continue;
    for (const [, name] of tag.matchAll(/ (?:component|renderer)-url="\/([^"]+)"/g)) {
      visit(name);
    }
  }

  // Hint dependencies before their importers, below fonts and the poster.
  return [...modules].reverse().map((name) =>
    `<link rel="modulepreload" fetchpriority="low" href="/${name}">`
  ).join("");
}

export function homePreloads() {
  const imports = new Map();
  return {
    name: "plinth:home-preloads",
    hooks: {
      "astro:build:setup"({ updateConfig }) {
        updateConfig({
          plugins: [{
            name: "plinth:client-imports",
            applyToEnvironment: (env) => env.name === "client",
            generateBundle(_, bundle) {
              for (const chunk of Object.values(bundle)) {
                if (chunk.type === "chunk") imports.set(chunk.fileName, chunk.imports);
              }
            },
          }],
        });
      },
      async "astro:build:done"({ dir }) {
        for (const locale of locales) {
          const path = localizedPath(locale, "/").slice(1) || "index";
          const file = new URL(path + ".html", dir);
          const html = await readFile(file, "utf8");
          const links = preloadLinks(html, imports);
          await writeFile(file, html.replace("</head>", links + "</head>"));
        }
      },
    },
  };
}
