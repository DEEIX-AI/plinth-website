import { SITE_URL } from "@/lib/content";

export function GET() {
  return new Response(`User-agent: *
Allow: /
Disallow: /api/
Disallow: /discord
Disallow: /go/

Sitemap: ${SITE_URL}/sitemap.xml
Sitemap: ${SITE_URL}/docs-sitemap.xml
`);
}
