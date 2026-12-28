import { SITE_URL } from "@/lib/content";
import { sections, locales } from "@/lib/languages";
import { sitemap } from "@/lib/sitemap";

export function GET() {
  return sitemap(SITE_URL, ["/", ...sections.map((section) => "/" + section)], locales);
}
