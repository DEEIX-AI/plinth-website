# Block Editing & Toolbar

Reordering paragraphs, moving a list to another section, or adding bold styling and links to a phrase should not require endless drag-selects and cut-and-paste.

## Selection Floating Toolbar

Select any text with your mouse or keyboard to summon a compact floating formatting toolbar above the selection:

![Floating formatting toolbar appearing above selected text for bold, italic, inline code, and links](../assets/md-toolbar.png)

Common actions include:

- **Inline formatting**: Bold, italic, strikethrough, highlight, and inline code.
- **Insert link**: Click the link button (or press `⌘K` / `Ctrl+K`). If your clipboard already contains a URL, pressing `⌘V` automatically wraps the selection as `[selected text](https://...)`.
- **Block conversion**: Quickly turn the current paragraph into a heading, blockquote, bullet list, numbered list, or task list.

If you prefer a purely keyboard-driven workspace, disable the floating toolbar in **Settings → Editing & Writing**, or set:

```json
{
  "markdown": {
    "selectionToolbar": false
  }
}
```

## Block Handles & Drag-to-Reorder

Hover near the left edge of any paragraph, heading, list item, blockquote, table, or code block to reveal a subtle **block handle** (grip icon):

- **Drag to reorder**: Press and drag the handle up or down, then release when the insertion indicator appears to move the entire block.
- **Whole-block copy/cut**: Select the block handle and press `⌘C` / `⌘X` to copy or cut the block as raw Markdown. Pasting elsewhere automatically adds clean surrounding blank lines.
- **Safe boundaries**: Dragging preserves code-block fences, multi-line blockquotes, and nested list structure. Each drag creates a single undo entry (`⌘Z` reverts it cleanly).

## Inline Editing Shortcuts

- **Auto-pairing & step-out**: Live Preview automatically pairs `*`, `_`, `` ` ``, `~`, `$`, and CJK brackets/quotes. When the cursor sits right before a closing delimiter, press `Tab` to jump past it. Pressing `Backspace` inside an empty pair removes both characters.
- **Wrap selection**: Select text and type `**`, `` ` ``, `"`, or `（` to wrap the selection instead of replacing it.
- **Two-step undo**: After an automatic replacement or block conversion, the first `⌘Z` undoes only the transformation (keeping the raw characters you typed); the second `⌘Z` deletes the characters themselves.

## Further Reading

- [Slash Commands](./slash-commands.md)
- [Live Preview & Source Mode](./live-preview.md)
- [Copy & Paste](../guides/copy-and-paste.md)
- [CJK Typography, Smart Punctuation & Spellcheck](./cjk-and-spellcheck.md)
