import type { ReactNode } from "react";
import type { Messages } from "@/lib/messages";
import type { ChangelogEntry } from "@/lib/releases";

function renderInlineMarkdown(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRe = /`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)]+)\)|\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined) {
      nodes.push(
        <code key={`c-${key++}`} className="cl-inline-code">
          {match[1]}
        </code>,
      );
    } else if (match[2] !== undefined && match[3] !== undefined) {
      nodes.push(
        <a
          key={`a-${key++}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="cl-inline-link"
        >
          {match[2]}
        </a>,
      );
    } else {
      nodes.push(<strong key={key++}>{renderInlineMarkdown(match[4])}</strong>);
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export function ReleaseNotes({ entry, copy, expanded = false }: {
  entry: ChangelogEntry;
  copy: Messages["changelogPage"];
  expanded?: boolean;
}) {
  const { summary, sections, bullets, paragraphs = [] } = entry;
  const preview = !summary && bullets.length > 4 && sections.length > 1;
  const groups = sections.map((section, i) => {
    const Heading = section.subheading ? "h4" : "h3";
    return (
      <div key={i} className="cl-section">
        {section.heading && <Heading>{section.heading.replace(/^[✨⚡🐛]\s*/u, "")}</Heading>}
        {section.paragraphs?.map((line, j) => <p key={j}>{renderInlineMarkdown(line)}</p>)}
        {!!section.bullets.length && <ul>
          {section.bullets.map((line, j) => <li key={j}>{renderInlineMarkdown(line)}</li>)}
        </ul>}
      </div>
    );
  });
  const body = groups.length ? groups.slice(preview ? 1 : 0) : <ul className="cl-bullets">{bullets.map((line, i) => <li key={i}>{renderInlineMarkdown(line)}</li>)}</ul>;

  return (
    <div className="cl-body">
      {summary && <p className="cl-summary">{renderInlineMarkdown(summary)}</p>}
      {!!paragraphs.length && <aside className="cl-notice">
        {paragraphs.map((line, i) => <p key={i}>{renderInlineMarkdown(line)}</p>)}
      </aside>}
      {preview && groups[0]}
      {(!summary && !preview) || bullets.length <= 4 ? body : (
        <details open={expanded}>
          <summary><span>{copy.showMore}</span><span>{copy.showLess}</span> · {bullets.length}</summary>
          {body}
        </details>
      )}
    </div>
  );
}
