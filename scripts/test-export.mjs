// Run after pnpm run build. Check the static HTML, including layout metadata.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { hasCompactVideo, scenes } from "../src/lib/tour-media.ts";
import { documentationVersion } from "../src/lib/releases.ts";
import { getAllDocEntries, getDocHref } from "../src/lib/docs/manifest.ts";
import { docLocales, languages, locales, localizedPath, sections } from "../src/lib/languages.ts";

const catalog = JSON.parse(readFileSync(new URL("../src/lib/extensions-catalog.json", import.meta.url), "utf8"));
const exported = (file) => new URL("../out/" + file, import.meta.url);
const read = (file) => readFileSync(exported(file), "utf8");
const absolute = (url) => new URL(url).href;

function alternateLinks(markup) {
  const links = [...markup.matchAll(/<(?:link|xhtml:link)\s+[^>]*hreflang="([^"]+)"[^>]*>/gi)];
  const urls = Object.fromEntries(
    links.map(([tag, lang]) => [lang, absolute(tag.match(/\bhref="([^"]+)"/)[1])]),
  );
  assert.equal(Object.keys(urls).length, links.length, "duplicate hreflang");
  return urls;
}

function checkPages(sitemap, origin, paths, available) {
  const entries = [...read(sitemap).matchAll(/<url>([\s\S]*?)<\/url>/g)];
  const urls = new Map(
    entries.map(([, entry]) => [
      absolute(entry.match(/<loc>(.*?)<\/loc>/)[1]),
      alternateLinks(entry),
    ]),
  );
  assert.equal(urls.size, entries.length, "duplicate sitemap URL");
  assert.equal(urls.size, paths.length * available.length);

  const titles = new Set();
  for (const path of paths) {
    const expected = Object.fromEntries(
      available.map((lang) => [lang, new URL(localizedPath(lang, path), origin).href]),
    );
    expected["x-default"] = expected.en;
    for (const locale of available) {
      const url = expected[locale];
      const pathname = localizedPath(locale, path);
      const html = read((pathname === "/" ? "index" : pathname.slice(1)) + ".html");
      const head = html.split("</head>")[0];
      if (path !== "/") {
        const styles = head.match(/<link rel="stylesheet" href="\/([^"]+)"/)?.[1];
        assert.ok(styles && existsSync(exported(styles)), `Missing shared styles at ${url}`);
      }
      const title = head.match(/<title>(.+?)<\/title>/)?.[1];
      assert.ok(title && !titles.has(locale + title), `Missing or duplicate title at ${url}`);
      titles.add(locale + title);
      assert.match(head, /<meta name="description" content="[^"]+"/, url);
      assert.doesNotMatch(head, /<meta name="robots"[^>]*noindex/i, url);
      assert.equal(head.match(/<html [^>]*lang="([^"]+)"/)?.[1], locale, url);
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1, url);
      assert.equal(absolute(head.match(/<link rel="canonical" href="([^"]+)"/)?.[1]), url);
      assert.equal(absolute(head.match(/<meta property="og:url" content="([^"]+)"/)?.[1]), url);
      assert.deepEqual(alternateLinks(head), expected, url);
      assert.deepEqual(urls.get(url), expected, url);
      const og = [...head.matchAll(/<meta property="og:locale:alternate" content="([^"]+)"/g)];
      assert.deepEqual(
        og.map(([, lang]) => lang).sort(),
        available
          .filter((lang) => lang !== locale)
          .map((lang) => languages[lang].og)
          .sort(),
        url,
      );
    }
  }
}

test("site sitemap matches localized HTML and social metadata", () => {
  checkPages(
    "sitemap.xml",
    process.env.NEXT_PUBLIC_SITE_URL || "https://plinthwrite.com",
    ["/", ...sections.map((section) => "/" + section), ...catalog.map(item => "/extensions/" + item.id)],
    locales,
  );
});

test("localized navigation points to published pages and anchors", () => {
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://plinthwrite.com").origin;
  const fileFor = (path) => (path === "/" ? "index" : path.slice(1)) + ".html";
  for (const locale of locales) {
    const home = read(fileFor(localizedPath(locale, "/")));
    const header = home.match(/<header class="masthead"[^>]*>(.*?)<\/header>/s)?.[1];
    const footer = home.match(/<footer class="site-footer"[^>]*>(.*?)<\/footer>/s)?.[1];
    assert.ok(header && footer, locale);
    const links = [...header.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(links[1], origin + (locale.startsWith("zh-") ? "/zh/docs" : "/docs"));
    assert.deepEqual(links.slice(2, 5), [
      localizedPath(locale, "/extensions"),
      localizedPath(locale, "/themes"),
      localizedPath(locale, "/downloads#releases"),
    ]);
    for (const [, href] of (header + footer).matchAll(/href="([^"]+)"/g)) {
      const url = new URL(href, origin);
      if (url.origin !== origin || url.pathname === "/discord") continue;
      const file = fileFor(url.pathname);
      assert.ok(existsSync(exported(file)), href);
      if (url.hash) assert.ok(read(file).includes('id="' + url.hash.slice(1) + '"'), href);
    }
    const downloads = read(fileFor(localizedPath(locale, "/downloads")));
    assert.equal(downloads.match(/class="cl-timeline"/g)?.length, 1);
    assert.doesNotMatch(downloads, /cl-switch|dl-channel-switch/);
    const dates = [...downloads.matchAll(/<article class="cl-entry"[^>]*>.*?<time date[Tt]ime="([^"]+)"/gs)].map(match => match[1]);
    assert.ok(dates.length > 1);
    assert.deepEqual(dates, [...dates].sort().reverse());
    assert.ok(downloads.includes('id="releases"'));
    assert.ok(downloads.includes('class="cl-body"'));
    const jumps = [...downloads.matchAll(/href="#v([^"]+)"/g)];
    assert.ok(jumps.length > 0);
    for (const [, version] of jumps) assert.ok(downloads.includes('id="v' + version + '"'));
    const gallery = read(fileFor(localizedPath(locale, "/themes")));
    const directory = read(fileFor(localizedPath(locale, "/extensions")));
    for (const item of catalog) {
      const path = localizedPath(locale, "/extensions/" + item.id);
      assert.ok(directory.includes('href="' + path + '"'), path);
      const detail = read(fileFor(path));
      assert.ok(detail.includes(item.sha256) && detail.includes(item.asset), path);
      if (item.categories.includes("themes")) {
        assert.ok(gallery.includes('href="' + path + '"'), path);
        assert.ok(detail.includes('src="/themes/' + item.id + '.webp"'), path);
      }
    }
    const covers = [...gallery.matchAll(/src="(\/themes\/[^"]+\.webp)"/g)];
    assert.ok(covers.length, locale);
    for (const [, path] of covers) assert.ok(existsSync(exported(path.slice(1))), path);
  }
});

test("documentation advertises only published translations on the main domain", () => {
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://plinthwrite.com").origin;
  assert.ok(read("robots.txt").includes("Sitemap: " + origin + "/docs-sitemap.xml"));
  checkPages(
    "docs-sitemap.xml",
    origin,
    getAllDocEntries().map(({ slug }) => getDocHref("en", slug)),
    docLocales,
  );
});

test("long-lived cache rules target existing versioned assets only", () => {
  const rules = read("_headers").trim().split(/\n\n+/);
  assert.ok(rules.length <= 100);
  for (const rule of rules) {
    const [path, header] = rule.split("\n");
    assert.match(path, /^\/_astro\//);
    assert.ok(existsSync(exported(path.slice(1))), path);
    assert.match(header, /Cache-Control: public, max-age=31536000, immutable/);
  }
});

test("home renders with inline styles and preloads only initial assets", () => {
  for (const locale of locales) {
    const path = localizedPath(locale, "/");
    const html = read((path === "/" ? "index" : path.slice(1)) + ".html");
    const head = html.split("</head>")[0];
    assert.doesNotMatch(head, /rel="stylesheet"|__VITE_ASSET__|@import\s/, path);
    assert.match(head, /<style>.*?\.intro\s*\{/s, path);
    const fonts = [...head.matchAll(/<link rel="preload" href="\/([^"]+)" as="font"[^>]+>/g)];
    assert.equal(fonts.length, 2, path);
    assert.equal(new Set(fonts.map(([, file]) => file)).size, 2, path);
    for (const [link, file] of fonts) {
      assert.match(link, /crossorigin="anonymous"/);
      assert.ok(existsSync(exported(file)) && head.includes(`url(/${file})`), file);
    }
    const links = [...head.matchAll(/<link rel="modulepreload"[^>]+>/g)];
    const modules = new Set();
    for (const [link] of links) {
      assert.match(link, /fetchpriority="low"/);
      const file = link.match(/href="\/([^"]+)"/)[1];
      assert.ok(existsSync(exported(file)), file);
      assert.doesNotMatch(file, /HeroPlinthWasm|DocsShell|\.wasm$/);
      modules.add(file);
    }
    assert.ok(modules.size > 0, path);
    assert.equal(modules.size, links.length, path);
    const landing = html.match(/<astro-island\b[^>]*component-export="LandingPage"[^>]*>/)?.[0];
    assert.ok(landing, path);
    for (const attr of ["component-url", "renderer-url"]) {
      const file = landing.match(new RegExp(attr + '="/([^"]+)"'))?.[1];
      assert.ok(modules.has(file), `Missing ${attr} at ${path}`);
    }
  }
});

test("home slots and structured data are present before JavaScript runs", () => {
  for (const locale of locales) {
    const path = localizedPath(locale, "/");
    const html = read((path === "/" ? "index" : path.slice(1)) + ".html");
    for (const id of ["focus", "performance", "trust", "faq"]) {
      assert.ok(html.includes(`id="${id}"`), `${path} missing ${id}`);
    }
    const json = html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1];
    assert.ok(json, path);
    const graph = JSON.parse(json)["@graph"];
    const app = graph.find((node) => node["@type"] === "SoftwareApplication");
    assert.equal(app.inLanguage, locale);
    const faq = graph.find((node) => node["@type"] === "FAQPage");
    assert.ok(faq.mainEntity.length > 0);
    assert.equal(faq.mainEntity.length, (html.match(/<details\b/g) ?? []).length);
    assert.doesNotMatch(html, /(?:src|href)="\/_next\//);
  }
});

test("published documentation has a searchable entry and an HTML body", () => {
  const search = JSON.parse(read("api/search-index.json"));
  const indexed = new Set(
    search.filter((item) => item.version === "stable").map((item) => item.url),
  );
  for (const { slug } of getAllDocEntries()) {
    for (const locale of docLocales) {
      const url = getDocHref(locale, slug);
      const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://plinthwrite.com").origin;
      assert.ok(indexed.has(origin + url), url);
      const html = read(url.slice(1) + ".html");
      assert.doesNotMatch(html, /<a [^>]*href="(?:https:\/\/docs\.plinthwrite\.com|\/(?:zh\/)?docs(?:\/|"))/, url);
      if (slug.length > 0) {
        assert.match(html, /class="docs-prose">[\s\S]*?<(?:p|h2|ul|ol|table)\b/, url);
      }
    }
  }
  assert.match(read("404.html"), /<meta name="robots" content="noindex"/);
});

test("the documentation badge follows the bundled stable release in both languages", () => {
  for (const locale of docLocales) {
    const html = read(getDocHref(locale, []).slice(1) + ".html");
    const tag = html.match(/class="docs-sb-version-tag">([^<]+)<\/span>/)?.[1];
    assert.equal(tag, "v" + documentationVersion);
  }
});

test("home tours ship both poster sizes and the expected fast-start videos", () => {
  for (const locale of ["en", "zh", "en-dark", "zh-dark"]) {
    for (const scene of scenes) {
      const base = "overview/" + locale + "/" + scene;
      for (const ext of ["webp", "mp4"]) {
        const original = readFileSync(exported(base + "." + ext));
        const small = exported(base + ".compact." + ext);
        if (ext === "mp4" && !hasCompactVideo(scene)) {
          assert.equal(existsSync(small), false, base);
          continue;
        }
        const compact = readFileSync(small);
        assert.ok(compact.length > 0 && compact.length < original.length, base);
        if (ext === "mp4") {
          const moov = compact.indexOf("moov");
          assert.ok(moov > 0 && moov < compact.indexOf("mdat"), base);
        }
      }
    }
  }
});

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function checkOgImageForHtml(htmlFile, { expectDedicated = false } = {}) {
  const siteOrigin = (process.env.NEXT_PUBLIC_SITE_URL || "https://plinthwrite.com").replace(/\/$/, "");
  const head = read(htmlFile).split("</head>")[0];
  const ogImg = head.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  const twImg = head.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1];
  const ogW = head.match(/<meta property="og:image:width" content="([^"]+)"/)?.[1];
  const ogH = head.match(/<meta property="og:image:height" content="([^"]+)"/)?.[1];

  assert.ok(ogImg, `Missing og:image in ${htmlFile}`);
  assert.equal(twImg, ogImg, `twitter:image mismatch in ${htmlFile}`);
  assert.equal(ogW, "1200", `Unexpected og:image:width in ${htmlFile}`);
  assert.equal(ogH, "630", `Unexpected og:image:height in ${htmlFile}`);
  assert.ok(ogImg.startsWith(siteOrigin + "/"), `og:image outside SITE_URL in ${htmlFile}: ${ogImg}`);

  const relPath = ogImg.slice(siteOrigin.length + 1);
  if (expectDedicated) {
    assert.ok(
      relPath !== "og-en.png" && relPath !== "og-zh.png",
      `Expected dedicated OG image instead of fallback ${relPath} in ${htmlFile}`,
    );
  }

  const filePath = exported(relPath);
  assert.ok(existsSync(filePath), `Missing generated OG PNG ${relPath} referenced by ${htmlFile}`);
  const buf = readFileSync(filePath);
  assert.ok(buf.length > 24 && buf.subarray(0, 8).equals(PNG_MAGIC), `Invalid PNG header for ${relPath}`);
  assert.equal(buf.readUInt32BE(16), 1200, `Expected PNG width 1200 for ${relPath}`);
  assert.equal(buf.readUInt32BE(20), 630, `Expected PNG height 630 for ${relPath}`);
}

test("every page and documentation route points to an existing 1200x630 PNG OG image", () => {
  for (const locale of locales) {
    const homePath = localizedPath(locale, "/");
    checkOgImageForHtml((homePath === "/" ? "index" : homePath.slice(1)) + ".html");
    for (const section of sections) {
      const sectionPath = localizedPath(locale, "/" + section);
      checkOgImageForHtml(sectionPath.slice(1) + ".html", { expectDedicated: true });
    }
  }
  checkOgImageForHtml("theme-builder.html", { expectDedicated: true });
  for (const { slug } of getAllDocEntries()) {
    for (const locale of docLocales) {
      checkOgImageForHtml(getDocHref(locale, slug).slice(1) + ".html", { expectDedicated: true });
    }
  }
});
