# CJK Typography, Smart Punctuation & Spellcheck

Plinth is tuned for mixed CJK and Latin writing—from automatic spacing, full-width shortcuts, and corner quotes to English spellcheck and autocorrect. Every automatic transform skips protected zones (code blocks, math, links, and YAML) and uses two-step undo so it never silently rewrites your draft.

![CJK typography settings covering auto-spacing, symbol pairing, corner quotes, and full-width shortcuts](../assets/md-cjk.png)

## CJK Typography Options

Open **Settings → Editing & Writing** (or **Edit → Auto-Format** in the menu bar) to toggle each feature independently:

| Setting | Default | Description |
| --- | --- | --- |
| **Auto-space CJK and Latin** (`autoSpaceCjk`) | Off | Automatically inserts a half-width space between Chinese/Japanese/Korean characters and Latin letters or numbers as you type |
| **Auto-pair CJK punctuation** (`autoPairCjk`) | On | Auto-pairs `（）`, `「」`, `『』`, `《》`, `【】`, `〈〉`, `“”`, and `‘’`, with skip-over on closing characters and backspace removal for empty pairs |
| **Use corner quotes 「」** (`cornerQuotes`) | Off | Converts curly quotes `“”` / `‘’` into traditional corner quotes `「」` / `『』` as you type |
| **CJK full-width shortcuts** (`cjkShortcuts`) | On | Trigger headings, lists, and task checkboxes using full-width punctuation without switching out of a CJK input method |

> [!TIP]
> In **Settings → Editing & Writing**, hover over a setting label to preview the exact before-and-after behavior.

## Full-Width Shortcuts Reference

With **CJK full-width shortcuts** enabled, type any of the following at the start of a line while using a CJK IME:

| Typed Input | Converted Result |
| --- | --- |
| `＃ ` through `＃＃＃＃＃＃ ` | H1–H6 headings (`# ` through `###### `) |
| `＞ ` | Blockquote (`> `) |
| `· `, `• `, or `— ` | Bullet list (`- `) |
| `1、` or `1．` + Space | Numbered list (`1. `) |
| `【】 ` or `-【】 ` | Task checkbox (`- [ ] `) |

Need to clean up an older note in one pass? Run **Edit → Transform Text → Add Spaces Between CJK and Latin** (or use the Command Palette) to normalize spacing across the entire document, reversible in a single `⌘Z`. The same menu also provides **Full-width / Half-width conversion**.

## Smart Punctuation & Text Replacements

Enable these individually under **Settings → Editing & Writing → Smart Punctuation & Text Replacements** (all three default to off):

- **Smart quotes** (`smartQuotes`): Converts straight ASCII quotes `"` / `'` into typographic curly quotes `“”` / `‘’` based on surrounding context.
- **Smart dashes** (`smartDashes`): Converts `--` into an en dash `–`, and typing a third `-` upgrades it to an em dash `—`.
- **Text replacements** (`textReplacements`): Replaces unescaped sequences as you type:
  - Arrows: `<->` → `↔`, `->` → `→`, `<-` → `←`, `=>` → `⇒` (skips `-->` and `<!--`)
  - Punctuation & math: `...` → `…`, `!=` → `≠`, `>=` → `≥`, `<=` → `≤`
  - Symbols: `(c)` → `©`, `(r)` → `®`, `(tm)` → `™`

## Protected Zones & Two-Step Undo

All auto-pairing, auto-spacing, smart punctuation, and whole-document formatting strictly skip these protected zones:

- YAML / TOML Front Matter
- Fenced code blocks and inline code
- Display math and inline math
- Link and image URLs `(...)`, reference link definitions `[id]: url`, and WikiLinks `[[...]]`
- HTML tags and bare URLs

**Two-step undo**: Right after typing a character that triggers an automatic replacement, pressing `⌘Z` / `Ctrl+Z` once reverts only the automatic transform while keeping your original keystroke. Pressing `⌘Z` a second time deletes the character itself.

## English Spellcheck & Autocorrect

Configure these under **Settings → Editing & Writing → Spellcheck** (both default to off):

- **English spellcheck**: Draws wavy underlines beneath suspected typos in both Live Preview and Source Mode. It automatically ignores protected zones, CJK characters, identifiers containing digits/underscores/slashes, ALL-CAPS acronyms, and camelCase words, and includes built-in technical terms (such as `plinth`, `markdown`, `mermaid`, and `katex`). Right-click an underlined word to view suggestions or choose **Add to Dictionary**.
  - On macOS, Plinth uses the native system spellchecker; on Windows and Linux, it uses the bundled dictionary plus system word lists.
- **Autocorrect spelling**: Fixes common English typos when you finish a word with a space or punctuation (for example, `teh` → `the`, `adn` → `and`, `recieve` → `receive`, `seperate` → `separate`). Every correction is undoable in one step.

## Font Testing & Missing-Glyph Filtering

Missing CJK glyphs and inconsistent font fallbacks noticeably affect long-form readability. Open the font picker in **Settings → Appearance** to compare installed font families against the same CJK sample text, enable **No missing glyphs in sample** to filter out incomplete fonts, or import local `.ttf` / `.otf` / `.zip` font packs (see [Themes & Typography](../customization/themes-and-typography.md)).

## Further Reading

- [Live Preview & Source Mode](./live-preview.md)
- [Block Editing & Toolbar](./editing-and-toolbar.md)
- [Themes & Typography](../customization/themes-and-typography.md)
- [Settings & Config Files](../customization/settings-and-config.md)
