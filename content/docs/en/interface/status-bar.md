# Status Bar & Word Count

The status bar along the bottom edge summarizes reading, editing, and file state at a glance so you can track length and position without opening extra panels.

## What the Status Bar Shows

- **Word & character count**: Live total for the current document (counting CJK characters individually and Latin words by boundary).
- **Selection statistics**: Whenever you select text, the status bar switches to selection counts—showing selected characters, words, and lines—ideal for length-limited essays, abstracts, or social posts.
- **Cursor position**: Current 1-based line and column numbers, handy alongside terminal output or `plinth file.md:line:col`.
- **Encoding & line endings**: File text encoding and newline format (such as `UTF-8`, `LF` / `CRLF`).
- **Mode & file status**: Indicates Live Preview vs. Source Mode, unsaved changes, and background sync or cloud-placeholder status (status animations automatically pause when the window is unfocused to reduce idle CPU usage).

![Status bar dynamically switching to selection word count and stats when text is highlighted](../assets/selection-status.png)

## Show or Hide the Status Bar

If you prefer a completely blank-sheet look, you can hide the status bar anytime:

- **Settings UI**: Go to **Settings → Layout** and toggle **Status Bar**.
- **Command Palette**: Search for `Status Bar` to toggle visibility.
- **Config file**: Add the following to `config.json`:

```json
{
  "editor": {
    "statusBar": false
  }
}
```

## How Mixed CJK–English Word Counting Works

Plinth counts mixed CJK and English prose in a way that reflects actual reading length:

- Each Han character, Japanese kana, or Korean Hangul syllable counts as 1 character/word unit.
- Contiguous runs of Latin letters or digits (such as `Markdown` or `2026`) count as 1 word.
- Markdown syntax markers (such as `#`, `**`, and link URLs) are excluded from prose counts so the number matches what readers actually see.

> [!NOTE]
> In very large documents, count updates are lightly throttled so typing latency stays unaffected.

## Further Reading

- [Window & Title Bar](./window.md)
- [Focus & Typewriter Modes](../writing/writing-modes.md)
- [CJK Typography, Smart Punctuation & Spellcheck](../writing/cjk-and-spellcheck.md)
