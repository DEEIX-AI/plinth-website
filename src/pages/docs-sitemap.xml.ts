import { DOCS_URL } from "@/lib/content";
import { getAllDocEntries, getDocHref } from "@/lib/docs/manifest";
import { docLocales } from "@/lib/languages";
import { sitemap } from "@/lib/sitemap";

export function GET() {
  return sitemap(
    DOCS_URL,
    getAllDocEntries().map(({ slug }) => getDocHref("en", slug)),
    docLocales,
  );
}
