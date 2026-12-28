# Tables

Plinth gives standard GFM Markdown tables in-place visual editing, column alignment controls, spreadsheet paste support, and smooth horizontal scrolling for wide tables — no more manually counting pipe characters (`|`).

## Creating a Table

- **From the slash menu**: Type `/table` and press `Enter` to insert a starter table.
- **Directly in Markdown**: Type a header row and separator row, then press `Enter` to render it immediately:

```markdown
| Feature | Default Align | Right Align | Center Align |
| --- | :--- | ---: | :---: |
| Editing engine | Native Rust | 100% | ✓ |
| Math rendering | Offline | 100% | ✓ |
```

Colons (`:`) in the separator row control column alignment: `:---` for left, `---:` for right, and `:---:` for center.

## Cell Navigation & Structure Editing

| Action | Shortcut / Entry |
| --- | --- |
| Move to next / previous cell | `Tab` / `Shift+Tab` |
| Press `Tab` in the last cell | Automatically appends a new row |
| Edit cell contents | Click directly or navigate with arrow keys |
| Insert/delete rows or columns, change alignment | Table context menu / toolbar buttons |
| Inspect raw pipe syntax in Source Mode | `⌘/` (`Ctrl+/`) at any time |

> [!NOTE]
> Inline code, bold, italics, links, and inline math all render normally inside table cells. When CJK punctuation immediately follows inline code, Plinth preserves proper line-break rules so punctuation never wraps alone to the next line.

## Pasting from Excel, Numbers, or Google Sheets

- **Into empty body text**: Plinth detects tab-separated (TSV) clipboard data and generates a standard Markdown table automatically.
- **Inside an existing table**: Pastes starting from the active cell downward and to the right, expanding rows and columns automatically if the pasted block is larger (including padding omitted trailing cells on short rows).
- **Fill multiple cells**: Select multiple cells and paste a single plain value to fill every selected cell with that value.

## Horizontal Scrolling for Wide Tables

When a table has too many columns to fit comfortably within the reading column:

- The table container enables **independent horizontal scrolling** without widening the rest of the document or breaking heading and paragraph line lengths.
- Scroll right using two-finger trackpad gestures, a horizontal mouse wheel, or the scrollbar beneath the table.
- When exporting to PDF or HTML, borders, header fills, zebra striping, and cell padding follow your theme's `[elements.table]` configuration.

## Customizing Table Appearance in Themes

Theme authors can customize table styling in `theme.toml` under `[elements.table]` — including the `horizontal`, `grid`, `striped`, and `grid_striped` styles, outer `frame`, and vertical `padding_y`. See [Writing Themes](../developers/custom-themes.md).

## Further Reading

- [Markdown Guide](./markdown.md)
- [Copy & Paste](../guides/copy-and-paste.md)
- [File Previews](../workspace/file-previews.md)
