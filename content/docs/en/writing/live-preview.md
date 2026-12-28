# Live Preview & Source Mode

Plinth runs in **Live Preview** mode by default: you write directly on a formatted page, and only the Markdown syntax around your cursor expands temporarily for editing. When you want to inspect the full raw source, batch-replace paths, or examine deeply nested structures, press `⌘/` (`Ctrl+/`) to switch instantly to plain-text Source Mode.

![Switching smoothly between Live Preview and plain-text Source Mode](../assets/source-toggle.gif)

## How Live Preview Works

- **Render as you type**: Type `# ` or `## ` for headings, `- ` for bullet lists, `1. ` for numbered lists, `- [ ] ` for task checkboxes, and `> ` for blockquotes.
- **Reveal markers on cursor**: Move your cursor into bold text, italics, inline code, links, or math expressions to reveal the underlying `**`, `` ` ``, `[]()`, or `$` markers for precise editing. Move away and they fold back out of sight.
- **Edit tables, math, and diagrams in place**: No need to hunt for matching lines in a side-by-side preview. Click a table cell to edit it, or move your cursor into an equation to edit its LaTeX — formatting restores the moment you leave.
- **1:1 with plain text**: Plinth never injects proprietary tags or hidden comments into your `.md` files.

![Live Preview showing crisp headings, lists, blockquotes, and inline emphasis](../assets/md-write.png)

## Source Mode

Press `⌘/` (or run **Toggle Source Mode** from the Command Palette) to switch the current tab to a syntax-highlighted plain-text Markdown view.

![Source Mode displaying the exact raw Markdown corresponding to Live Preview](../assets/md-source.png)

Source Mode is especially useful when you want to:

- Audit relative image paths, reference-style link definitions, or heading anchors across a file.
- Precisely edit complex nested lists, raw HTML snippets, or YAML front matter.
- Jump to an exact line number (`⌘L` / `Ctrl+G`) while comparing against a Git diff or review comment.

> [!TIP]
> Switching modes **preserves your cursor position, selection, and undo/redo history**. You can also open the same document in a split view — Live Preview on one side, Source Mode on the other.

## Single Line Breaks & Hard Breaks

Under standard Markdown, a single Enter inside a paragraph collapses into a space. If you prefer pressing Enter once to start a visible new line, enable the preserve line breaks option in **Settings → Editing & Writing** (`markdown.preserveLineBreaks: true`).

| Scenario | Default (`preserveLineBreaks: false`) | Enabled (`preserveLineBreaks: true`) |
| --- | --- | --- |
| Single Enter | Merges with the previous line as one paragraph (standard CommonMark) | Renders as a visible line break |
| Two Enters | Starts a new paragraph | Starts a new paragraph |
| Two trailing spaces or `\` + Enter | Forces a hard break `<br>` | Forces a hard break `<br>` |

## IME & Cursor Handling

Plinth includes dedicated handling for CJK Input Method Editor (IME) composition in both Live Preview and Source Mode:

- Punctuation shortcuts and auto-pairing do not misfire while composing text.
- Clicking into body text or pressing arrow keys moves the cursor immediately to the rendered target position.
- You can optionally show line numbers (`markdown.lineNumbers`) or turn off word wrapping (`editor.wordWrap`) in **Settings → Editor**.

## Further Reading

- [Markdown Guide](./markdown.md)
- [Block Editing & Toolbar](./editing-and-toolbar.md)
- [Focus & Typewriter Modes](./writing-modes.md)
- [CJK Typography, Smart Punctuation & Spellcheck](./cjk-and-spellcheck.md)
