# Copy & Paste

Plinth picks the right copy and paste format based on cursor context and clipboard contents—bridging cleanly between rich-text apps and clean Markdown source, while falling back safely for oversized selections and protected code regions.

## Copy Methods Reference

| Action | Shortcut | Clipboard Format |
| --- | --- | --- |
| **Standard copy** | `⌘C` (Win/Linux `Ctrl+C`) | Writes readable plain text and rendered HTML rich text according to your "Copy as Markdown" preference; automatically falls back to plain text inside code blocks or above size limits |
| **Copy as Markdown** | `⌥⇧⌘C` (`Ctrl+Alt+Shift+C`) | Writes raw Markdown source only—ideal for pasting into other editors, PR descriptions, or chat tools |
| **Block copy / cut** | Select the left block handle, then `⌘C` / `⌘X` | Extracts the full Markdown block structure (heading section, code fence, blockquote, or table) |
| **Explicit format copy** | Edit / context menu | Force **Copy as Rich Text / HTML / Plain Text** |

> [!NOTE]
> To prevent large copies from stalling the UI, Plinth enforces a `512 KiB` safety limit on source text converted to rich-text HTML and a `32 KiB` limit on single-line hidden-syntax scanning. Above those thresholds, it falls back automatically to plain text.

## Smart Paste Behavior

When you press `⌘V` / `Ctrl+V` inside a Markdown document, Plinth handles the clipboard in this priority order:

1. **Verbatim paste in protected regions**: Inside inline code, fenced code blocks, or YAML Front Matter, text is always inserted as plain text—never reformatted or escaped.
2. **Web & rich-text to Markdown**: HTML copied from browsers, docs tools, or email is stripped of inline styling junk and converted into clean Markdown headings, nested lists, blockquotes, code blocks, and tables, with blank lines added between blocks.
3. **Wrap selection with a URL**: Select any text and paste a valid `http://` or `https://` URL to wrap it as `[selected text](https://...)` without pressing `⌘K` first.
4. **Full-line paste above**: When nothing is selected and the clipboard matches a full line just copied from Plinth, pasting inserts it on the line above the cursor.
5. **Save images with relative links**: Pasted screenshots or image files are saved into your configured attachment folder and inserted using a relative path (see [Images & Attachments](../writing/images.md)).
6. **Spreadsheet & table detection**: Tab-separated (TSV) data copied from Excel, Numbers, or Google Sheets becomes a new Markdown table in prose, or expands and overwrites cells down and to the right inside an existing table (see [Tables](../writing/tables.md)).

## Paste as Plain Text

Press `⇧⌘V` (Windows / Linux: `Ctrl+Shift+V`) to bypass HTML conversion, URL wrapping, and table detection and insert raw clipboard text only. In Live Preview prose, necessary plain-text escaping is preserved so characters are not accidentally rendered as formatting.

## Paste Boundaries by Focus Area

Plinth scopes paste behavior strictly to the currently focused surface:

- **Settings / search / overlay inputs**: Plain text only.
- **Markdown editor**: Full image, HTML, URL-wrapping, table, and plain-text pipeline.
- **File tree (left sidebar)**: Accepts files or images pasted directly from your file manager, saving them into the workspace with a rename confirmation prompt.
- **Built-in Terminal**: Uses terminal paste protection so multi-line text does not execute unintended commands.

## Further Reading

- [Tables](../writing/tables.md)
- [Images & Attachments](../writing/images.md)
- [Block Editing & Toolbar](../writing/editing-and-toolbar.md)
