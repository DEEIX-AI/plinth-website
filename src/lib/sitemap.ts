import { alternates, type SiteLocale } from "./languages";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function sitemap(
  origin: string,
  paths: string[],
  available: readonly SiteLocale[],
): Response {
  const entries = paths.flatMap((path) => {
    const urls = alternates(path, origin, available);
    const links = Object.entries(urls).map(
      ([lang, url]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(url)}" />`,
    );
    return available.map((locale) =>
      ["<url>", `<loc>${escapeXml(urls[locale])}</loc>`, ...links, "</url>"].join("\n"),
    );
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
