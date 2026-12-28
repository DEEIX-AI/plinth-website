# Slash Commands

Whenever you cannot remember a piece of Markdown syntax, type `/` on an empty line or inside a paragraph to open a live-filtering insert menu.

![Typing slash to open the quick insert menu and pressing Enter to insert a block](../assets/slash-command.gif)

## Triggering & Filtering

1. Type `/` in the editor body (outside inline code, code blocks, link URLs, and YAML front matter).
2. Keep typing keywords in English or Chinese to fuzzy-filter items (for example, `/heading`, `/table`, `/todo`, `/code`, `/mermaid`, or `/math`).
3. Use `↑` / `↓` to pick an item and press `Enter` or `Tab` to insert it. Press `Esc` to close the menu and keep the `/` character.

![Slash command menu grouping headings, lists, tables, code blocks, math, and diagrams](../assets/md-slash.png)

## Built-in Slash Items

| Category | Item | Output / Behavior |
| --- | --- | --- |
| **Headings** | Heading 1–3 (and deeper levels) | Inserts `# ` – `###### ` prefix |
| **Lists** | Bullet list / Numbered list / Task list | Inserts `- ` / `1. ` / `- [ ] ` |
| **Quotes & Callouts** | Blockquote / Callout | Inserts `> ` or a `> [!NOTE]` template |
| **Data & Code** | Table / Code block | Inserts a starter table or fenced code block |
| **Math & Diagrams** | LaTeX math block / Mermaid diagram | Inserts a `$$...$$` or ```` ```mermaid ```` block |
| **Media & Structure** | Image / Horizontal rule | Picks a local image to insert or adds `---` |

## Avoiding Accidental Triggers

- **Paths & dates**: Typing `/` immediately after letters or digits (such as `2026/12/21` or `a/b`) never triggers the slash menu.
- **Disabling shortcuts**: If you prefer not to use slash commands, disable the relevant `markdown.shortcuts` options in **Settings → Editing & Writing**.

## Further Reading

- [Block Editing & Toolbar](./editing-and-toolbar.md)
- [Markdown Guide](./markdown.md)
