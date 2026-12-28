# File Previews

Writing rarely happens against an empty `.md` file alone. Plinth includes built-in read-only viewers for common reference formats so you can keep data and source material open right beside your draft in [Split View](../interface/tabs-and-splits.md).

## Supported Preview Formats

| File Type | Extensions | Preview Capabilities |
| --- | --- | --- |
| **CSV / TSV tables** | `.csv`, `.tsv` | Structured table viewer for experiment data, metrics lists, and research samples |
| **JSON data** | `.json` | Syntax-highlighted, indented structure preview for configs, schemas, and API responses |
| **PDF documents** | `.pdf` | Preview pages in a pane on macOS and Windows. On Linux, open the file in a PDF reader. |
| **Raster images** | `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif` | Crisp zoomable viewing for screenshots and design mockups |
| **SVG vector graphics** | `.svg` | Native vector rendering for checking icons and illustration proportions |
| **Static HTML** | `.html`, `.htm`, `.xhtml` | Source, split, and read-only static preview (loads relative images and basic styling), plus **Open in Browser** for full scripts and stylesheets |

## CSV & JSON Reference Views

![CSV previewer displaying data in a clean table for side-by-side reference while writing](../assets/preview-csv.png)

![JSON previewer showing structured configuration with highlighted keys](../assets/preview-json.png)

## Image & SVG Previews

![Previewing high-resolution image assets directly inside a workspace pane](../assets/preview-image.png)

![SVG vector preview for quickly inspecting illustrations, icons, and geometry](../assets/preview-svg.png)

## Static HTML Preview Scope

For `.html`, `.htm`, and `.xhtml` files:

- **Built-in static preview**: Renders headings, paragraphs, lists, tables, and relative images using Plinth's typography. Use the toolbar to switch between **Source**, **Split**, and **Preview**.
- **Full web rendering**: For pages relying on external CSS frameworks, interactive JavaScript, or complex animations, click **Open in Browser** in the toolbar to view the saved file in your default system browser.

## Side-by-Side Reference Workflow

1. Drag a CSV or JSON file from the file tree or your system file manager to the right edge of the editor.
2. Keep writing your `.md` draft on the left with your reference material open on the right.
3. To bring CSV data into your note, copy cells and paste them directly as a Markdown table (see [Copy & Paste](../guides/copy-and-paste.md)).

## See Also

- [Notes, settings and backups](./data-and-backups.md)
- [Tabs & Split View](../interface/tabs-and-splits.md)
- [Workspaces & Files](./folders-and-files.md)
- [Export, Cloud Drives & Git](./export-and-sync.md)
