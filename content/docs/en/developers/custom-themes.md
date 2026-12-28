# Writing Themes

Plinth uses plain-text `theme.toml` (manifest v1) files to declare window colors, Markdown typography, syntax highlighting, gradient backdrops, bundled fonts, alternate colorways, and reading rhythms. Both the desktop app and `cargo xtask theme check` share the same parser and contrast-checking engine.

The full Draft 2020-12 schema lives at [theme-v1.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v1.schema.json), and every field, range, and WCAG contrast threshold is listed in [Theme Tokens Reference](./theme-tokens.md).

Official starter templates you can reference directly:

- [plinth.ash](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.ash) — Native standalone `theme.toml` theme example
- [plinth.han](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.han) — Chinese typography and alternate colorway example
- [warm-paper](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/plugins/warm-paper) — Catalog-ready extension package template (with `plugin.json`)

## Directory Layout & Local Install Paths

Local installation needs only the theme folder itself. To publish to the extension catalog, wrap it with `plugin.json`, `README.md`, and `LICENSE`:

```text
acme.warm-paper/
├── theme.toml      # Required: theme manifest, colors, and typography
├── cover.webp      # Optional: 5:4 preview cover image
└── fonts/          # Optional: bundled .ttf / .otf / .ttc font files
```

| Platform | Local Theme Directory |
| --- | --- |
| **macOS** | `~/Library/Application Support/plinth/themes/` |
| **Windows** | `%APPDATA%\plinth\themes\` (portable mode: `<exe_dir>\data\themes\`) |
| **Linux** | `$XDG_CONFIG_HOME/plinth/themes/` (default `~/.config/plinth/themes/`) |

The theme directory name must match `id` in `theme.toml` exactly. The `plinth.*` prefix is reserved for official themes (the 5 built-in themes plus bundled examples `plinth.han` and `plinth.ash`).

## Single-Mode vs. Adaptive Dual-Mode

Top-level required fields are `schema_version = 1`, `id`, `name`, SemVer `version`, and `color_scheme` (`"light"` / `"dark"` / `"auto"`); `author` and `description` are optional.

- **`light` or `dark`**: Put `[palette]` directly at the top level.
- **`auto` (adaptive dual-mode)**: Define `[light.palette]` and `[dark.palette]` separately — **do not** include a top-level `[palette]`.

```toml
schema_version = 1
id = "acme.editorial"
name = "Editorial"
version = "1.0.0"
color_scheme = "auto"

[light.palette]
frame = "#f4f1ea"
card = "#fcfaf5"
text = "#24211c"
text_muted = "#6e675d"
accent = "#375a7f"
selection = "#d8e5f2"

[dark.palette]
frame = "#121316"
card = "#1a1b20"
text = "#eae8e2"
text_muted = "#9b978e"
accent = "#81a8d6"
selection = "#28384d"

[typography]
body_latin_font = ["Inter", "sans-serif"]
body_cjk_font = ["PingFang SC", "Noto Sans CJK SC", "sans-serif"]
heading_font = ["Noto Serif CJK SC", "Georgia", "serif"]
mono_font = ["JetBrains Mono", "monospace"]
font_size = 16
line_height = 1.65
paragraph_gap = 0.6     # unit: em (valid range 0.3–2.5)
content_width = 740     # logical pixels
```

Each `[palette]` table requires `frame`, `card`, `text`, `text_muted`, and `accent`; all other UI colors are derived automatically. Colors accept `#RRGGBB`, `#RRGGBBAA`, and `rgba(r, g, b, a)`, as well as semantic tokens referencing the active variant: `$frame`, `$card`, `$popup`, `$text`, `$text_muted`, `$text_dim`, `$accent`, `$accent_fill`, and `$border`.

## `[chrome]`, `[syntax]`, and Interactive Color Overrides

- **`[chrome]`**: Overrides fine-grained window colors such as `top_bar_bg`, `sidebar_bg`, `editor_bg`, `status_bar_bg`, `group_bg`, `group_border`, `separator`, `control_bg`, `control_border`, `tree_selected_bg`, and `tree_selected_text`.
- **`[syntax]` / `ansi`**: Overrides syntax-highlighting colors and the 16-color terminal ANSI array (black, red, green, yellow, blue, magenta, cyan, white, followed by the 8 bright variants in the same order).
- **Automatic interaction states**: Primary buttons derive hover/pressed steps from `accent_fill` along an OKLCH ramp. Neutral controls composite hover layers over their own surface (boosting contrast automatically if below `1.08:1`), targeting `4.5:1` text contrast on enabled controls. To customize hover states, override them explicitly per variant:

```toml
[light.chrome]
tab_hover = "#316BC51C"
sidebar_hover = "#316BC525"

[dark.chrome]
tree_selected_bg = "#344965"
tree_selected_text = "#f2f6fb"
```

## `[elements]` Document Elements & `[layout]` Window Geometry

```toml
[layout]
surface_inset = 8           # Margin between editor card and window edge (0–32)
surface_radius = 8          # Editor card corner radius (0–32)
surface_gap = 8             # Gap between editor card and sidebar (0–32)
sidebar_inset = 8           # Sidebar outer inset (0–32)
sidebar_radius = 12         # Sidebar corner radius (0–32)
tabs_inside = true          # Render tabs inside the editor card
tree_icons = true           # Show file-type icons in the file tree
tree_radius = 8             # Selected row corner radius (0–20)
tree_selection_inset = 8    # Horizontal margin of selected row highlight (0–32)
tree_selection_shadow = false
tree_row_height = 34        # File tree row height (24–48)
page_padding = 48           # Single-side document padding (0–100)

[elements.headings]
align = "left"

[elements.h1]
scale = 1.9
weight = 700
rule = "below"              # none | below | double | left_bar

[elements.table]
style = "horizontal"        # grid | horizontal | striped | grid_striped
frame = true
padding_y = 0.5             # em (0–2)

[elements.list]
bullet = "twin"             # disc | dash | square | twin

[elements.link]
external_icon = false
```

## Gradient Backdrops, Named Inks, Colorways & Reading Rhythms

```toml
[light.palette.backdrop]
stops = ["#f1deed", "#f9e5e3", "#ffecd4"]
angle = 155
middle = 0.58
glow = "#e7dff4"
reach = 0.65

[light.palette.inks]
heading = "#34323b"
bar = "#d6bfe2"

[elements.headings]
color = "$ink.heading"

[elements.blockquote]
bar_color = "$ink.bar"

[[rhythms]]
id = "compact"
name = "Compact"
name_zh = "紧凑"
line_height = 1.5
paragraph_gap = 0.52
content_width = 792
```

- `palette.inks` supports up to 64 custom named colors (referenced via `$ink.<key>`). Every light/dark variant and colorway that uses a shared rule referencing `$ink.<key>` must define that key.
- `[[colorways]]` adds multiple alternate palettes to the same theme; top-level `default_colorway_name` / `default_colorway_name_zh` label the default palette.
- `[[rhythms]]` allows up to 8 presets (`line_height` range `1.1–2.4`, `paragraph_gap` range `0.3–2.5`, optional `content_width` range `480–1600`).
- Top-level `style_preset` accepts `"editorial"`, `"technical"`, `"academic"`, `"compact"`, `"modern"`, or `"minimal"`. `[[option_groups]]` defines up to 8 optional style overlay groups (each either a toggle via `default_enabled` or up to 8 `choices` overlaying `layout`, `typography`, `elements`, and `syntax`).
- `[[fonts]]` declares bundled `.ttf` / `.otf` / `.ttc` font files (`family`, `src`, optional `weight`, `style`, `license`); missing glyphs fall back automatically to later candidates and system fonts.

## Troubleshooting Common Errors

| Error / Symptom | Likely Cause & Fix |
| --- | --- |
| `paragraph_gap` validation failure | The unit is `em` (`0.3–2.5`), not pixels like `12` |
| `auto` theme parse error | A top-level `[palette]` was provided — move palettes into `[light.palette]` and `[dark.palette]` |
| Undefined `$ink.xxx` | A variant or `[[colorways]]` entry is missing that key in its `inks` table |
| No preview image generated in catalog | Ensure `[palette]` (or both variants) provides opaque 6-digit hex RGB values for `frame`, `card`, `text`, `text_muted`, `accent`, and `selection` |
| Error after editing theme, UI still intact | Plinth keeps the last valid loaded version active and reports the error in the status bar; fix the syntax and reload |

## Validation Commands

```sh
# Zero-compile basic validation and packaging (recommended)
python3 scripts/check.py /path/to/acme.editorial --pack /path/to/editorial.zip

# Full WCAG contrast diagnostics (requires the Plinth source repository)
cargo xtask theme check /path/to/acme.editorial --json
```

## See Also

- [Theme Tokens Reference](./theme-tokens.md)
- [Theme Extensions](./contributes/themes.md)
- [Validation & Publishing](./publishing.md)
- [Themes & Typography (User Guide)](../customization/themes-and-typography.md)
