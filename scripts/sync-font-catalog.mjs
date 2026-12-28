// Generate the catalogue, download sources and preview from one client revision.
// Usage: node scripts/sync-font-catalog.mjs /path/to/plinth [--check]
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const args = process.argv.slice(2);
const sourceRoot = args.find((arg) => !arg.startsWith("--")) || process.env.PLINTH_SRC;
assert.ok(sourceRoot && args.every((arg) => arg === sourceRoot || arg === "--check"),
  "Pass the client checkout or set PLINTH_SRC (optional --check)");
const plinthRoot = path.resolve(sourceRoot);
const siteRoot = path.resolve(import.meta.dirname, "..");

const catalogPath = path.join(plinthRoot, "crates/plinth-app/src/font_library/catalog.rs");
const picksPath = path.join(plinthRoot, "crates/plinth-theme/src/font_catalog.rs");
const specimensPath = path.join(plinthRoot, "crates/plinth-app/src/font_library/specimens.png");

const outJsonPath = path.join(siteRoot, "src/lib/font-catalog.json");
const outMaskPath = path.join(siteRoot, "public/fonts/specimens-mask.png");

const outSourcesPath = path.join(siteRoot, "src/lib/theme-builder-font-sources.json");

const LANGUAGE_TAGS = new Set([
  "Latin",
  "French",
  "Simplified",
  "Traditional",
  "HongKong",
  "Japanese",
  "Korean",
  "Greek",
  "Cyrillic",
]);

const USAGE_TAGS = new Set(["Interface", "Reading", "Heading", "Code", "Terminal"]);
const STYLE_TAGS = new Set(["Pixel", "Hand", "Round", "Book", "Geometric", "Legible"]);

const SOURCE_LABELS = [
  ["google/fonts", "Google Fonts"],
  ["adobe-fonts/source-han-sans", "Adobe Source Han"],
  ["adobe-fonts/source-han-serif", "Adobe Source Han"],
  ["be5invis/Sarasa-Gothic", "Sarasa Gothic"],
  ["lxgw/LxgwWenKai", "LXGW WenKai"],
  ["orioncactus/pretendard", "Pretendard"],
  ["yuru7/udev-gothic", "UDEV Gothic"],
  ["yuru7/PlemolJP", "PlemolJP"],
  ["naver/d2-coding-font", "D2Coding"],
  ["TakWolf/fusion-pixel-font", "Fusion Pixel"],
  ["iaolo/iA-Fonts", "iA Fonts"],
  ["subframe7536/maple-font", "Maple Mono"],
  ["eigilnikolajsen/commit-mono", "Commit Mono"],
  ["githubnext/monaspace", "Monaspace"],
  ["atelier-anchor/smiley-sans", "Smiley Sans"],
  ["yuru7/HackGen", "HackGen"],
  ["wanteddev/wanted-sans", "Wanted Sans"],
  ["y-kim/monoplex", "Monoplex"],
  ["rektdeckard/departure-mono", "Departure Mono"],
  ["paper-design/paper-mono", "Paper Mono"],
];

function normalizeKey(name) {
  return name.toLowerCase().replace(/[ \-_]/g, "");
}

function scanBalanced(text, openIndex, openChar, closeChar) {
  let depth = 0;
  let inString = false;
  for (let i = openIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '"' && text[i - 1] !== "\\") {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  throw new Error(`Unbalanced ${openChar}${closeChar} starting at ${openIndex}`);
}

function parseStrings(snippet) {
  return [...snippet.matchAll(/"((?:\\.|[^"\\])*)"/g)].map((m) => m[1]);
}

function parsePicks(source) {
  const start = source.indexOf("const PICKS");
  assert.ok(start >= 0, "Could not locate const PICKS in font_catalog.rs");
  const arrOpen = source.indexOf("[", source.indexOf("=", start));
  const arrClose = scanBalanced(source, arrOpen, "[", "]");
  const body = source.slice(arrOpen + 1, arrClose);

  const index = new Map();
  let rank = 0;
  let pos = 0;
  while (pos < body.length) {
    const tupleOpen = body.indexOf("(", pos);
    if (tupleOpen < 0) break;
    const tupleClose = scanBalanced(body, tupleOpen, "(", ")");
    const chunk = body.slice(tupleOpen + 1, tupleClose);

    const namesOpen = chunk.indexOf("[");
    const namesClose = scanBalanced(chunk, namesOpen, "[", "]");
    const tagsOpen = chunk.indexOf("[", namesClose + 1);
    const tagsClose = scanBalanced(chunk, tagsOpen, "[", "]");

    const names = parseStrings(chunk.slice(namesOpen + 1, namesClose));
    const tags = chunk
      .slice(tagsOpen + 1, tagsClose)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    for (const name of names) {
      const k = normalizeKey(name);
      if (!index.has(k)) index.set(k, { rank, tags });
    }
    rank += 1;
    pos = tupleClose + 1;
  }
  return index;
}

function rawToBlobUrl(rawUrl) {
  const m = rawUrl.match(/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.+)$/);
  if (!m) return rawUrl;
  return `https://github.com/${m[1]}/${m[2]}/blob/${m[3]}/${m[4]}`;
}

function deriveSource(url, family) {
  if (url.includes("raw.githubusercontent.com/google/fonts/")) {
    return {
      sourceLabel: "Google Fonts",
      sourceUrl: `https://fonts.google.com/?query=${encodeURIComponent(family)}`,
    };
  }
  const gh = url.match(/(?:raw\.githubusercontent\.com|github\.com)\/([^/]+\/[^/]+)\//);
  const slug = gh ? gh[1] : "";
  const match = SOURCE_LABELS.find(([prefix]) => slug.startsWith(prefix) || url.includes(prefix));
  return {
    sourceLabel: match ? match[1] : slug || "Upstream",
    sourceUrl: slug ? `https://github.com/${slug}` : url,
  };
}

function deriveLicense(rawLicenseUrl, sourceUrl) {
  return {
    licenseLabel: "SIL OFL 1.1",
    licenseUrl: rawLicenseUrl ? rawToBlobUrl(rawLicenseUrl) : sourceUrl,
  };
}

function parsePackages(source) {
  const start = source.indexOf("pub(crate) static PACKAGES");
  assert.ok(start >= 0, "Could not locate PACKAGES in catalog.rs");
  const arrOpen = source.indexOf("[", source.indexOf("=", start));
  const arrClose = scanBalanced(source, arrOpen, "[", "]");
  const body = source.slice(arrOpen + 1, arrClose);

  // Take the pinned revision from the macro, including when the client updates Google Fonts.
  const googleBase = source.match(/concat!\(\s*"(https:\/\/raw\.githubusercontent\.com\/google\/fonts\/[^"]+\/ofl\/)"\s*,\s*\$dir/)?.[1];
  const packages = [];
  const token = /(Package\s*\{|google_font!\s*\()/g;
  let match;
  while ((match = token.exec(body)) !== null) {
    const isMacro = match[1].startsWith("google_font!");
    const openChar = isMacro ? "(" : "{";
    const closeChar = isMacro ? ")" : "}";
    const openIdx = body.indexOf(openChar, match.index);
    const closeIdx = scanBalanced(body, openIdx, openChar, closeChar);
    const chunk = body.slice(openIdx + 1, closeIdx);
    token.lastIndex = closeIdx + 1;

    if (isMacro) {
      const strs = parseStrings(chunk);
      const tagsMatch = chunk.match(/\[([^\]]+)\]/);
      assert.ok(strs.length >= 5 && tagsMatch, `Malformed google_font!: ${chunk.slice(0, 80)}`);
      const [id, family, label, dir, file, sha256] = strs;
      assert.ok(googleBase, "Missing Google Fonts macro URL");
      const tags = tagsMatch[1]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const bytesMatch = chunk.slice(chunk.indexOf(`"${file}"`) + file.length + 2).match(/[\d_]+/);
      assert.ok(bytesMatch, `Missing byte length in google_font! for ${id}`);
      packages.push({
        id,
        family,
        label,
        tags,
        sourceUrlRaw: `${googleBase}${dir}/${file}`,
        bytes: Number(bytesMatch[0].replaceAll("_", "")),
        sha256,
        licenseUrlRaw: `${googleBase}${dir}/OFL.txt`,
        bundledLicenses: [],
      });
    } else {
      const id = chunk.match(/id:\s*"([^"]+)"/)?.[1];
      const family = chunk.match(/family:\s*"([^"]+)"/)?.[1];
      const label = chunk.match(/label:\s*"([^"]+)"/)?.[1];
      const tagsMatch = chunk.match(/tags:\s*&\[([^\]]+)\]/);
      const sourceStart = chunk.indexOf("source:");
      const srcOpen = chunk.indexOf("{", sourceStart);
      const srcClose = scanBalanced(chunk, srcOpen, "{", "}");
      const srcChunk = chunk.slice(srcOpen + 1, srcClose);
      const sourceUrlRaw = srcChunk.match(/url:\s*"([^"]+)"/)?.[1];
      const bytes = Number(srcChunk.match(/bytes:\s*([\d_]+)/)?.[1]?.replaceAll("_", ""));
      const sha256 = srcChunk.match(/sha256:\s*"([^"]+)"/)?.[1];
      const member = chunk.match(/member:\s*Some\(\s*"([^"]+)"/)?.[1];
      assert.ok(id && family && label && tagsMatch && sourceUrlRaw && bytes > 0, `Malformed Package: ${id}`);

      let licenseUrlRaw = null;
      let bundledLicenses = [];
      const licMatch = chunk.match(/license:\s*License::(Remote|Bundled)\s*\(/);
      assert.ok(licMatch, `Missing license block for ${id}`);
      const licOpen = chunk.indexOf("(", licMatch.index);
      const licClose = scanBalanced(chunk, licOpen, "(", ")");
      const licChunk = chunk.slice(licOpen + 1, licClose);
      if (licMatch[1] === "Remote") {
        licenseUrlRaw = licChunk.match(/url:\s*"([^"]+)"/)?.[1] ?? null;
      } else {
        bundledLicenses = parseStrings(licChunk);
      }

      packages.push({
        id,
        family,
        label,
        tags: tagsMatch[1]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sourceUrlRaw,
        sha256,
        member,
        bytes,
        licenseUrlRaw,
        bundledLicenses,
      });
    }
  }
  return packages;
}

async function convertSpecimensMask(expectedRows) {
  const img = await loadImage(specimensPath);
  const width = img.width;
  const height = img.height;
  assert.equal(width, 80, `Expected specimen width 80, got ${width}`);
  assert.equal(height, expectedRows * 48, `Expected specimen height ${expectedRows * 48}, got ${height}`);

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const gray = data[i];
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
    data[i + 3] = gray;
  }

  // Verify every row has both transparent and visible pixels.
  const rowPixels = width * 48;
  for (let row = 0; row < expectedRows; row += 1) {
    let hasZero = false;
    let hasInk = false;
    const base = row * rowPixels * 4;
    for (let p = 0; p < rowPixels; p += 1) {
      const a = data[base + p * 4 + 3];
      if (a === 0) hasZero = true;
      else if (a > 0) hasInk = true;
      if (hasZero && hasInk) break;
    }
    assert.ok(hasZero && hasInk, `Specimen row ${row} appears blank or solid`);
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toBuffer("image/png");
}

const [catalogSrc, picksSrc] = await Promise.all([
  readFile(catalogPath, "utf8"),
  readFile(picksPath, "utf8"),
]);

const picks = parsePicks(picksSrc);
const packages = parsePackages(catalogSrc);
assert.ok(packages.length > 0, "Empty font catalogue");
assert.equal(new Set(packages.map((pkg) => pkg.id)).size, packages.length, "Duplicate font ID");

const sources = Object.fromEntries(packages.map(({ id, sourceUrlRaw: url, sha256, member, bytes }) => {
  assert.match(id, /^[a-z0-9][a-z0-9-]*$/);
  assert.match(sha256 ?? "", /^[0-9a-f]{64}$/, `Missing source checksum for ${id}`);
  assert.match(url, /^https:\/\/(?:raw\.githubusercontent\.com|github\.com)\//);
  if (member) {
    assert.match(url, /\.(zip|7z)$/i);
    return [id, { kind: "archive", archiveUrl: url, member, sha256 }];
  }
  assert.match(url, /\.(ttf|otf|ttc)$/i, `Unsupported font format for ${id}`);
  // Both endpoints serve the exact upstream revision, including variable axes.
  const fallbackUrl = url.replace(/^https:\/\/raw\.githubusercontent\.com\/([^/]+\/[^/]+)\/([^/]+)\//,
    "https://cdn.jsdelivr.net/gh/$1@$2/");
  const source = { kind: "direct", primaryUrl: url, sha256 };
  // Large CJK files exceed the mirror's size limit.
  if (fallbackUrl !== url && bytes <= 20_000_000) source.fallbackUrl = fallbackUrl;
  return [id, source];
}));

const entries = packages.map((pkg, index) => {
  const advice = picks.get(normalizeKey(pkg.family)) ?? picks.get(normalizeKey(pkg.label));
  assert.ok(advice && advice.tags.length > 0, `Missing font_catalog advice for ${pkg.family} (${pkg.label})`);

  const languages = pkg.tags.filter((t) => LANGUAGE_TAGS.has(t)).map((t) => t.toLowerCase());
  const shape = pkg.tags.includes("Serif") ? "serif" : pkg.tags.includes("Sans") ? "sans" : null;
  const width = pkg.tags.includes("Monospace") ? "monospace" : "proportional";
  const usage = advice.tags.filter((t) => USAGE_TAGS.has(t)).map((t) => t.toLowerCase());
  const style = advice.tags.filter((t) => STYLE_TAGS.has(t)).map((t) => t.toLowerCase());

  const { sourceLabel, sourceUrl } = deriveSource(pkg.sourceUrlRaw, pkg.family);
  const { licenseLabel, licenseUrl } = deriveLicense(pkg.licenseUrlRaw, sourceUrl, pkg.bundledLicenses);

  return {
    index,
    id: pkg.id,
    family: pkg.family,
    label: pkg.label,
    rank: advice.rank,
    bytes: pkg.bytes,
    languages,
    shape,
    width,
    usage,
    style,
    sourceLabel,
    sourceUrl,
    licenseLabel,
    licenseUrl,
  };
});

// Validate all inputs (including the sprite dimensions) before writing any site assets.
const json = (value) => Buffer.from(JSON.stringify(value, null, 2) + "\n");
const outputs = [
  [outJsonPath, json(entries)],
  [outSourcesPath, json(sources)],
  [outMaskPath, await convertSpecimensMask(entries.length)],
];
for (const [file, bytes] of outputs) {
  const current = await readFile(file).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (current?.equals(bytes)) continue;
  const name = path.relative(siteRoot, file);
  assert.ok(!args.includes("--check"), `Outdated font asset: ${name}`);
  await writeFile(file, bytes);
  console.log(`Updated ${name}`);
}
console.log(`Checked ${entries.length} fonts, download sources and specimen rows.`);
