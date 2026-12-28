# Markdown Guide

Paste this example into a new note. Switch between [source and live preview](./live-preview.md) to see what each mark does.

```markdown
# Weekend plans

Visit the **botanical garden** and bring the [packing list](Packing.md).

- [ ] Check the weather
- [x] Book tickets
```

Leave a space after the heading marker `#` and the list marker `-`. Separate paragraphs with a blank line. To make the example link work, create `Packing.md` in the same folder.

For specific examples, see [links](./links.md), [images](./images.md), [tables](./tables.md), [math](./math.md) or [code and diagrams](./diagrams-and-code.md).

## Headings & Paragraphs

```markdown
# Heading 1
## Heading 2
### Heading 3
#### Heading 4
##### Heading 5
###### Heading 6
```

- Headings automatically populate the [document Outline](../interface/sidebar-and-outline.md) and **Go to Symbol** (`⌘F12` / `⇧⌘O`).
- Press `⌘1` – `⌘6` inside the editor to turn the current line into the corresponding heading level.
- Heading hierarchy automatically generates a PDF bookmark tree on export.

## Inline Formatting & Emphasis

| Syntax | Rendered Output | Shortcut (macOS) |
| --- | --- | --- |
| `**bold**` or `__bold__` | **bold** | `⌘B` |
| `*italic*` or `_italic_` | *italic* | `⌘I` |
| `***bold italic***` | ***bold italic*** | — |
| `~~strikethrough~~` | ~~strikethrough~~ | — |
| `==highlight==` | Highlighted text | — |
| `` `inline code` `` | Monospace code span | — |
| `H~2~O` / `x^2^` | Subscript / superscript (extension) | — |

> [!TIP]
> When inline code appears inside CJK sentences, Plinth handles line-break rules properly for immediately following punctuation (such as `、`, `。`, or `)`), keeping punctuation from wrapping alone onto the start of the next line.

## Lists & Task Lists

- **Bullet lists**: Start a line with `- `, `* `, or `+ `. Press `Tab` to indent and `Shift+Tab` to outdent.
- **Numbered lists**: Start a line with `1. ` — pressing Enter continues numbering automatically.
- **Task lists**: Write `- [ ] Todo` and `- [x] Done`. In Live Preview, clicking a checkbox toggles it directly and writes `[ ]` or `[x]` back to disk.

```markdown
- [x] Draft research outline
  - [x] Compare export formats
  - [ ] Finish English documentation
- [ ] Publish release notes
```

## Blockquotes & Callouts

Start a line with `> ` for a blockquote (nest deeper with `>> `). For highlighted admonition cards, use GitHub- and Obsidian-compatible callout syntax:

```markdown
> [!NOTE]
> Background context or supplementary details.

> [!TIP]
> A practical tip to speed up your workflow.

> [!IMPORTANT]
> Essential requirements you need to know.

> [!WARNING]
> Common pitfalls or notable behavioral changes.

> [!CAUTION]
> Warnings involving data loss or security risks.
```

## Footnotes, Horizontal Rules & Escaping

- **Footnotes**: Add a reference like `See details here[^1]` inline, then define `[^1]: Detailed footnote explanation.` at the bottom of the note.
- **Horizontal rules**: Put three or more `---`, `***`, or `___` on their own line.
- **Escaping special characters**: Prefix characters such as `*`, `_`, `#`, `[`, or `$` with a backslash `\` to render them literally (for example, `\*not italic\*`).

## Plinth Markdown Dialect & Boundaries

Plinth's parser (`plinth-markdown`) uses **CommonMark + GFM** as its baseline and layers on extensions commonly used in notes and long-form writing:

- **Standard baseline**: CommonMark + GFM (tables, task lists, strikethrough, autolinks, Alerts / Callouts) + YAML front matter.
- **Math & diagrams**: Inline `$...$` and `\(...\)`, block `$$...$$` and `\[...\]`, and fenced `mermaid` diagram blocks.
- **Note & typography extensions**: `==highlight==`, `^superscript^`, `~subscript~`, `[[WikiLinks]]`, `[^id]` footnotes, `%%inline comments%%`, `:emoji:` shortcodes, and standalone `[TOC]` lines.

### Strict CommonMark / GFM Mode (`markdown.strictMode`)

Enabling **Strict Mode** in **Settings → Markdown** turns off the non-standard extensions below and keeps them as literal text — ideal when writing docs that must conform strictly to GitHub or CommonMark parsers:

- **Disabled**: `==highlight==`, `^superscript^` / `~subscript~`, `[[WikiLinks]]`, callouts, `%%inline comments%%`, `\(...\)` / `\[...\]` LaTeX delimiters, `:emoji:` shortcodes, and `[TOC]`.
- **Kept**: GFM tables, strikethrough, task lists, YAML front matter, footnotes (controlled by `markdown.footnotes`), autolinks (controlled by `markdown.autolink`), and `$...$` / `$$...$$` (controlled by `markdown.mathEnabled` / `markdown.mathSingleDollar`).

Each extension can also be toggled individually under `markdown.*` in `config.json` (see [Settings & Config Files](../customization/settings-and-config.md)).

### Mixed Inline HTML Boundaries

Common safe HTML tags can be written directly inside Markdown. Unknown tags outside the allowlist have their tags stripped while keeping inner text; HTML comments (`<!-- ... -->`) are hidden:

| Category | Supported Tags |
| --- | --- |
| **Text styling** | `<b>`, `<strong>`, `<i>`, `<em>`, `<s>`, `<del>`, `<strike>`, `<u>`, `<ins>`, `<code>`, `<kbd>`, `<tt>`, `<samp>`, `<mark>`, `<small>`, `<sup>`, `<sub>` |
| **Layout & media** | `<br>`, `<a href>`, `<img>`, `<picture>`, `<source>` |
| **Block structure** | `<h1>`–`<h6>`, `<details>`, `<summary>`, `<pre>` |

For security and cross-device consistency, Markdown bodies **never execute `<script>` or external scripts**. To inspect standalone `.html` files with styling and interactivity, open them in Plinth's [File Previews](../workspace/file-previews.md) or launch them in your system browser.

### Cross-Tool Portability

- `==highlight==`, `%%comments%%`, `[[WikiLinks]]`, callouts, and `[TOC]` degrade gracefully to plain text in strict CommonMark renderers without losing or corrupting content.
- When using **Export Markdown**, `export.markdownWikilinksToRelative` (enabled by default) automatically converts `[[WikiLinks]]` into standard relative Markdown links.

## Further Reading

- [Tables](./tables.md)
- [Links & WikiLinks](./links.md)
- [Math](./math.md)
- [Diagrams & Code Blocks](./diagrams-and-code.md)
- [Front Matter](./front-matter.md)
- [Migrating from Obsidian or Typora](../getting-started/migrating.md)
