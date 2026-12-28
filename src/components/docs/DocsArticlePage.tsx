import { DocsBody, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { DocsArticleBody } from "@/components/docs/DocsArticleBody";
import { DocsCopyMarkdown } from "@/components/docs/DocsCopyMarkdown";
import type { Locale } from "@/lib/content";
import type { RenderedDoc } from "@/lib/docs/loader";

export function DocsArticlePage({
  locale,
  doc,
  children,
}: {
  locale: Locale;
  doc: Pick<RenderedDoc, "title" | "toc" | "rawMarkdown">;
  children: React.ReactNode;
}) {
  return (
    <DocsPage toc={doc.toc} breadcrumb={{ enabled: false }} tableOfContent={{ style: "clerk" }}>
      <div className="docs-article-header">
        <DocsTitle className="mb-0">{doc.title}</DocsTitle>
        <DocsCopyMarkdown rawMarkdown={doc.rawMarkdown} locale={locale} />
      </div>
      <DocsBody>
        <DocsArticleBody>{children}</DocsArticleBody>
      </DocsBody>
    </DocsPage>
  );
}
