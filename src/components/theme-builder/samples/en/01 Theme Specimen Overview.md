---
title: Theme Specimen Overview
tags:
  - typography
  - palette
  - contrast
  - fonts
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Theme Specimen Overview

Use this note to inspect text hierarchy, contrast, callouts, diagrams, math, collapsible sections, and syntax highlighting in one view. Inline styles cover **bold**, *italic*, ***bold italic***, ~~deprecated~~, <u>underline</u>, ==highlighted spans==, `inline code`, keyboard keys <kbd>⌘</kbd> + <kbd>K</kbd>, subscript H~2~O and superscript x^2^, an external link to [Plinth](https://plinthwrite.com), wikilinks to [[02 Long-Form Reading Essay]] and [[Font Pairing & Rhythm]], and footnotes[^1] [^2]. %% Inline comment visible only in Source and Split modes %%

> A thoughtful reading theme stays out of the way: calm paper surfaces, crisp ink, and accents used only where attention belongs.
>
> > Nested quotes let you verify layered quote bars, indentation, and secondary fill contrast across light and dark modes.

> [!NOTE] Note · Surface Hierarchy
> Base layers come from `palette.frame`, `palette.card`, and `palette.text`. Secondary chrome derives automatically unless explicitly overridden.

> [!TIP] Tip · Inspect & Pin Any Token
> Toggle the Inspector in the toolbar and click anywhere in the live canvas to jump to its controlling tokens or pin a single token directly.

> [!IMPORTANT] Important · Body Contrast
> Keep primary text at `4.5:1` or higher against `palette.card` under WCAG AA, and keep muted labels comfortably above `3:1`.

> [!WARNING] Warning · High Saturation
> Avoid pure white text or neon accents in dark mode. Slightly muted chroma reduces halation during long writing sessions.

> [!CAUTION] Caution · Overwriting Local Themes
> Exporting `theme.toml` replaces an existing local theme folder with the same ID. Verify both light and dark variants before sharing.

<details>
<summary>Expandable details block: shortcuts and locking tip</summary>

Press <kbd>⌘</kbd> + <kbd>Z</kbd> to undo the last edit or shuffle. Click the lock icon beside any sidebar group or individual token row to pin it while shuffling the rest.

</details>

---

## Typography & Rhythm

Second-level headings divide major chapters. Adjusting heading scale, weight, and spacing shifts the mood between an editorial journal and a technical notebook.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Plinth theme light and dark specimen" />
</picture>

### Lists & Tasks

- Unordered lists show bullet styling and vertical breathing room
  - Nested indentation should stay crisp and restrained
  - Wrapped lines should align cleanly with the first letter above
- Ordered lists trace clear steps:
  1. Choose a calm paper surface and ink pair
  2. Tune accent, link, and selection tints
  3. Toggle dark mode to verify code blocks, diagrams, and callouts

- [x] Verify `H1`–`H3` heading scale and weight contrast
- [x] Confirm all five callout alerts are clearly distinct
- [ ] Read through the long-form essay to judge scrolling comfort

### Contrast Reference

| Region | Token | Target | Status |
| :--- | :--- | :---: | ---: |
| Body copy | `palette.text` | >= 7.0:1 | Pass |
| Muted labels | `palette.text_muted` | >= 4.5:1 | Pass |
| Text selection | `palette.selection` | Soft & legible | Check |
| Callout borders | `elements.alerts.*` | 5 distinct hues | Pass |

## Mathematics & Mermaid Diagrams

Inline relative luminance is $L = 0.2126 R + 0.7152 G + 0.0722 B$, and the WCAG contrast ratio is defined as:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Preview
  Preview --> Exported
  Preview --> Draft
```

## Syntax Highlighting

These four snippets exercise all 9 core syntax tokens (comments, keywords, types, functions, strings, numbers, properties, decorators, and plain text):

```rust
use std::fmt;

/// Contrast ratio between two relative luminances (1.0 – 21.0).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ContrastRatio(pub f64);

impl ContrastRatio {
    pub fn between(l1: f64, l2: f64) -> Self {
        let (hi, lo) = if l1 >= l2 { (l1, l2) } else { (l2, l1) };
        let ratio = (hi + 0.05) / (lo + 0.05);
        Self(ratio)
    }

    pub fn grade(self) -> &'static str {
        match self.0 {
            r if r >= 7.0 => "AAA",
            r if r >= 4.5 => "AA",
            r if r >= 3.0 => "AA Large",
            _ => "Fail",
        }
    }
}

impl fmt::Display for ContrastRatio {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:.2}:1 ({})", self.0, self.grade())
    }
}
```

```toml
[meta]
name = "Paper Slate"
mode = "light"

[palette]
frame = "#F4F5F7"
card = "#FFFFFF"
text = "#1F2329"
accent = "#335CFF"
```

```typescript
export interface ThemeCheckResult {
  token: string;
  ratio: number;
  passesAA: boolean;
}

export function evaluateToken(token: string, ratio: number): ThemeCheckResult {
  const minRatio = token.includes("muted") ? 3.0 : 4.5;
  return { token, ratio: Number(ratio.toFixed(2)), passesAA: ratio >= minRatio };
}
```

```diff
 [palette]
-accent = "#3B82F6"
-selection = "#BFDBFE"
+accent = "#335CFF"
+selection = "#DCE4FF"
```

[^1]: Footnote example: useful for keeping citations and secondary notes out of the main prose flow.
[^2]: WCAG contrast ratios above are computed from relative sRGB luminance.
