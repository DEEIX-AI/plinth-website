# Theme Extensions

`contributes.themes` adds **Plinth native `theme.toml`** files (manifest v1) or **JSON / JSONC palette** files to the theme picker in **Settings → Appearance**, and `contributes.styleOverlays` layers declarative style overlay TOML files on top of the active theme.

## Comparing the Theme Formats

| Format | Example File | Best For |
| --- | --- | --- |
| **Plinth `theme.toml` v1 (recommended)** | `theme.toml` | Full control over window colors, body typography, heading ornaments, tables, lists, gradient backgrounds, named colors, alternate palettes, reading rhythm, and bundled fonts |
| **JSON palette** | `lake.json` | Lightweight color palettes supporting `#RGB`, `#RGBA`, `#RRGGBB`, and `#RRGGBBAA` |
| **Style overlay (`styleOverlays`)** | `dense.toml` | Composable layout or styling adjustments layered on top of any chosen theme |

## 1. Declare in `plugin.json`

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "example.warm-paper",
  "name": "Warm Paper",
  "version": "1.0.0",
  "contributes": {
    "themes": ["theme.toml"]
  }
}
```

You can declare multiple theme files in a single extension package (for example, light and dark variants), or bundle them alongside `styleOverlays` and `iconThemes`.

## 2. Stable Theme IDs

The identifier for a theme contributed by an extension is derived from **the extension package ID and the theme file's relative path**:

- Changing the display name, tweaking color values, or bumping the extension version **keeps the theme ID unchanged**, so existing user selections stay intact.
- Avoid renaming theme file paths inside the package after publishing; otherwise users will need to re-select the theme.

## 3. Mapping Rules for JSON Palettes

- Supports `#RGB`, `#RGBA`, `#RRGGBB`, and `#RRGGBBAA`.
- Base colors inherit from Plinth's light or dark foundation respectively; tokens that cannot be mapped directly are flagged in the `cargo xtask plugin check` report without blocking loading.
- JSON files shipped inside a release ZIP should be strict JSON (no comments and no trailing commas).

## 4. Store Theme Card Previews (`themePreview`)

To show an instant color-swatch preview for your theme in **Extensions → Discover**, include these six 6-digit RGB hex colors in your theme manifest:

- `frame` (window background frame)
- `card` (main paper surface card)
- `text` (primary body text)
- `text_muted` / `textMuted` (muted text)
- `accent` (accent color)
- `selection` (selection background)

When building the catalog, `scripts/catalog.py` automatically detects these six values and writes them to the `themePreview` field in `index.json`.

## Further Reading

- **Official examples you can reference**: [warm-paper theme package](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/plugins/warm-paper) · [plinth.ash](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.ash) · [plinth.han](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.han)
- [Theme Tokens Reference](../theme-tokens.md) — Complete field list and WCAG contrast requirements
- [Writing Themes](../custom-themes.md) — Getting started guide and examples
- [Quick Start](../quick-start.md)
- [Validation & Publishing](../publishing.md)
