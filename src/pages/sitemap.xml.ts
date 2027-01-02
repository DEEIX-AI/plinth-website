import { extensionsCatalog } from "@/lib/extensions-catalog";
import { SITE_URL } from "@/lib/content";
import { sections, locales } from "@/lib/languages";
import { sitemap } from "@/lib/sitemap";

export async function GET() {
  return sitemap(SITE_URL, [
    "/",
    ...sections.map(section => "/" + section),
    ...extensionsCatalog.map(item => "/extensions/" + item.id),
  ], locales);
}
