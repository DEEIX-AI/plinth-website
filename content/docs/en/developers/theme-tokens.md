# Theme Tokens Reference

This reference documents every field, valid range, default, semantic color reference, and WCAG contrast threshold for Plinth's `theme.toml` (manifest v1), derived directly from `crates/plinth-theme`. For a gentle introduction and complete examples, see [Writing Themes](./custom-themes.md).

The full Draft 2020-12 schema is available at [theme-v1.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v1.schema.json).

## 1. Top-Level Metadata & Structure

The top-level manifest rejects undeclared keys (`deny_unknown_fields`).

| Field | Required | Type / Constraint | Description |
| --- | :---: | --- | --- |
| `schema_version` | **Yes** | Integer (fixed at `1`) | Manifest format version |
| `id` | **Yes** | Lowercase dotted ID (≤ 64 chars) | Must contain `.`; each segment starts with `[a-z0-9]` followed by `[a-z0-9-]*`. Must match the theme directory name. `plinth.*` is reserved for official themes (bundled examples `plinth.han` and `plinth.ash` excepted) |
| `name` | **Yes** | String (1–128 chars) | Theme display name; control and bidi control characters are forbidden |
| `version` | **Yes** | SemVer string | Strict semantic version (for example, `1.0.0`) |
| `author` | No | String (≤ 128 chars) | Author name |
| `description` | No | String (≤ 512 chars) | Short description; omitting it produces a diagnostic warning |
| `color_scheme` | **Yes** | `"light"` \| `"dark"` \| `"auto"` | `"light"` / `"dark"` requires a top-level `[palette]`; `"auto"` requires `[light.palette]` and `[dark.palette]` and forbids top-level `palette`, `chrome`, `syntax`, and `ansi` |
| `default_colorway_name` | No | String (1–48 chars) | Label for the default palette when `[[colorways]]` is declared |
| `default_colorway_name_zh` | No | String (1–48 chars) | Simplified Chinese label for the default palette; requires `default_colorway_name` |
| `style_preset` | No | Enum | `"editorial"` \| `"technical"` \| `"academic"` \| `"compact"` \| `"modern"` \| `"minimal"` |
| `option_groups` | No | Array of tables (≤ 8) | Optional style overlay groups; each supports a toggle (`default_enabled`) or up to 8 `choices` overriding `style_preset`, `layout`, `typography`, `elements`, and `syntax` |

## 2. Color Formats & Semantic References

All color fields accept these literal formats:

- `#RRGGBB` (opaque 6-digit hex RGB)
- `#RRGGBBAA` (8-digit hex RGBA with alpha)
- `rgba(r, g, b, a)` (`r`/`g`/`b` integers `0–255`, `a` float `0–1`)

Inside `[chrome]`, `[syntax]`, and `[elements.*]` (and their `light`/`dark` variant tables), you can also reference semantic tokens from the active variant:

| Token | Resolves To |
| --- | --- |
| `$frame` | Window frame background |
| `$card` | Document card surface |
| `$popup` | Popover and menu background (falls back to `$card` when unset) |
| `$text` | Primary body text color |
| `$text_muted` | Muted secondary text color |
| `$text_dim` | Subtle hint and placeholder text color (blended from `text` and `card` when unset) |
| `$accent` | Theme accent color |
| `$accent_fill` | Solid fill for primary buttons and accents (adjusted automatically to keep text contrast ≥ `4.5:1`) |
| `$border` | Variant border color |
| `$ink.<name>` | Custom named ink color defined in `[palette.inks]` |

> [!NOTE]
> `palette.inks` accepts at most **64** entries. Keys must be 1–32 lowercase ASCII letters, digits, or underscores (`[a-z0-9_]`). If a shared `[elements.*]` rule references `$ink.<name>`, every light/dark variant and every `[[colorways]]` entry must define that key.

## 3. `[palette]` (or `[light.palette]` / `[dark.palette]`)

| Field | Required | Type / Constraint | Default / Derivation | Description |
| --- | :---: | --- | --- | --- |
| `frame` | **Yes** | Color literal | — | Window outer frame and backdrop base |
| `card` | **Yes** | Color literal | — | Main document editor card background |
| `text` | **Yes** | Color literal | — | Primary body text color |
| `text_muted` | **Yes** | Color literal | — | Sidebar, secondary label, and caption text |
| `accent` | **Yes** | Color literal | — | Accent color (links, active states, etc.) |
| `popup` | No | Color literal | Same as `card` | Dialog, Command Palette, and dropdown background |
| `text_dim` | No | Color literal | `mix(text, card, 0.52)` | Subtle placeholder and disabled text |
| `accent_fill` | No | Color literal | Derived from `accent` for `4.5:1` | Solid fill for primary buttons |
| `selection` | No | Color literal | `accent` at 24% alpha | Editor selection highlight background |
| `error` | No | Color literal | Built-in light/dark preset | Error and destructive action color |
| `warning` | No | Color literal | Built-in light/dark preset | Warning color |
| `tinted_tab` | No | Boolean | `true` | Whether the active tab carries a subtle accent tint |
| `gutter` | No | `[color, color]` | `[text_dim, text_muted]` | Inactive / active line-number gutter colors |
| `git` | No | `[color × 4]` | Built-in light/dark preset | Order: modified, added, deleted, conflict |
| `inks` | No | Key-value table (≤ 64) | Empty | Named ink palette referenced via `$ink.<name>` |
| `backdrop` | No | Sub-table | None | Three-stop linear gradient across the workspace |

> [!TIP]
> To enable automatic catalog preview cards (`themePreview`), specify opaque 6-digit hex RGB values for `frame`, `card`, `text`, `text_muted`, `accent`, and `selection` in `[palette]` (or in each variant for dual-mode themes).

### `[palette.backdrop]` Sub-Table

| Field | Required | Range / Type | Default | Description |
| --- | :---: | --- | --- | --- |
| `stops` | **Yes** | `[color, color, color]` | — | Start, middle, and end stops (must be opaque, `a = 1.0`) |
| `angle` | No | `0.0–360.0` | `180.0` | Clockwise angle measured from straight up |
| `middle` | No | `0.01–0.99` | `0.5` | Position of the middle color stop |
| `glow` | No | Color literal | None | Radial soft glow fading outward from the top-left corner |
| `reach` | No | `0.01–1.0` | `1.0` | Fraction of distance over which the radial glow fades to zero |

## 4. `[chrome]` UI & Interaction Overrides

All keys in `[chrome]` (or `[light.chrome]` / `[dark.chrome]`) are optional and accept color literals or semantic references (including `$ink.<name>`).

### Containers, Surfaces & Borders

| Key | Target Surface |
| --- | --- |
| `top_bar_bg` | Top title bar / tab bar background |
| `sidebar_bg` | Dedicated left sidebar background (enables a separate sidebar backing surface when set) |
| `editor_bg` | Actual editor paper surface background |
| `status_bar_bg` | Bottom status bar background |
| `tab_fill` | Active tab fill color |
| `tab_divider` | Tab divider line |
| `group_bg` | Secondary container background (grouped cards, code blocks, etc.) |
| `group_border` | Secondary container border |
| `separator` | Pane separator line |
| `control_bg` | Input, button, and control background |
| `control_border` | Control border |
| `border` | General border |
| `popup_border` | Popover and dropdown border |
| `shadow` | Floating surface shadow color |
| `scrim` | Modal backdrop scrim |

### Interaction States, Controls & Selection

| Key | Target Surface |
| --- | --- |
| `hover` | Generic hover overlay |
| `hover_text` | Generic hover text color |
| `text_on_accent` | Text on solid accent buttons and selected badges |
| `primary_hover` | Primary button hover fill |
| `primary_pressed` | Primary button pressed fill |
| `tab_hover` | Tab hover fill |
| `sidebar_hover` | Sidebar file row hover fill |
| `selected` | Generic selected background |
| `tree_selected_bg` | Active file row background in the file tree |
| `tree_selected_text` | Active file row text color in the file tree |
| `selected_inactive` | Inactive selection background |
| `selected_unfocused` | Unfocused window selection background |
| `switch_off` | Toggle switch track color when off |
| `switch_knob` | Toggle switch thumb color |
| `folder` | Folder icon tint |

### Editor Indicators & Scrollbars

| Key | Target Surface |
| --- | --- |
| `current_line` | Current-line highlight in Source Mode |
| `indent_guide` | Indent guide lines |
| `indent_guide_active` | Active scope indent guide line |
| `match_brace` | Matching bracket highlight |
| `search_match` | Search match background |
| `search_current` | Active search match background |
| `caret` | Text cursor color |
| `scrollbar` | Scrollbar thumb |
| `scrollbar_active` | Scrollbar hover / drag state |

> [!NOTE]
> Unspecified button hover and pressed states are derived from `accent_fill` along an OKLCH ramp. If a hover layer falls below `1.08:1` contrast against its surface or control text falls below `4.5:1`, the engine adjusts it automatically for readability.

## 5. `[syntax]` & `ansi`

`[syntax]` (or `[light.syntax]` / `[dark.syntax]`) accepts 21 token keys, each as a color literal / semantic reference or a `{ color, bold, italic }` object:

`text`, `keyword`, `builtin`, `string`, `number`, `comment`, `function`, `decorator`, `property`, `type`, `variable`, `tag`, `attribute`, `escape`, `heading`, `emphasis`, `strong`, `link`, `inserted`, `deleted`, `warning`

`ansi` is a fixed **16-color array** (color literals only; semantic references are not supported):

- `0–7`: black, red, green, yellow, blue, magenta, cyan, white (normal)
- `8–15`: black, red, green, yellow, blue, magenta, cyan, white (bright)

## 6. `[typography]` & `[[fonts]]`

### `[typography]`

Font list fields accept either a **single string** or a **string array** (up to 16 items; each name ≤ 128 characters; `<`, `>`, `"`, `\`, `;`, `{`, `}`, and control characters are forbidden).

| Field | Type / Valid Range | Description |
| --- | --- | --- |
| `ui_font` / `ui_latin_font` / `ui_cjk_font` | Font name or array | UI fonts (`*_latin_font` takes precedence over the generic field) |
| `body_font` / `body_latin_font` / `body_cjk_font` | Font name or array | Body text fonts |
| `heading_font` / `heading_latin_font` / `heading_cjk_font` | Font name or array | Heading fonts |
| `mono_font` / `mono_latin_font` / `mono_cjk_font` | Font name or array | Monospace code fonts |
| `math_font` / `math_latin_font` | Font name or array | Math formula fonts |
| `emphasis_font` | Font name or array | Alternate font used when `elements.em.style = "font"` |
| `font_size` | Number `12.0–28.0` (default `16.0`) | Body font size (logical pixels) |
| `line_height` | Number `1.1–2.4` | Body line-height multiplier |
| `letter_spacing` | Number `-0.05–0.25` | Body letter spacing (`em`) |
| `paragraph_gap` | Number `0.3–2.5` | Paragraph spacing (in `em`, not `px`) |
| `content_width` | Integer `480–1600` (default `720`) | Document column width (logical pixels) |

### `[[fonts]]` (Bundled Fonts)

Each theme can declare up to **32** font entries. Each font file must be ≤ **8 MiB**, and the entire theme folder must be ≤ **20 MiB** (at most 256 entries, max directory depth 8).

| Field | Required | Type / Constraint | Description |
| --- | :---: | --- | --- |
| `family` | **Yes** | String | Must appear in one of the `[typography]` font lists above |
| `src` | **Yes** | Safe relative path in package | Only `.ttf`, `.otf`, and `.ttc` are allowed; symlinks, absolute paths, and `..` are forbidden |
| `weight` | No | Integer `100–900` (default `400`) | Font weight |
| `style` | No | `"normal"` \| `"italic"` | Font style |
| `license` | No | License name or package path | Omitting triggers a warning; values that look like paths (containing `/`, `\`, `:`, or ending in `.txt`/`.md`/`.rst`/`.html`) must point to a real regular file in the package |

## 7. `[layout]` Window Surface Geometry

All fields are optional logical pixels (or booleans). Unset fields inherit the host defaults:

| Field | Type / Valid Range | Description |
| --- | --- | --- |
| `surface_inset` | Integer `0–32` | Outer margin around the editor card |
| `surface_radius` | Integer `0–32` | Editor card corner radius |
| `surface_gap` | Integer `0–32` | Gap between the sidebar and the editor card |
| `sidebar_inset` | Integer `0–32` | Margin between the docked sidebar and the window edge |
| `sidebar_radius` | Integer `0–32` | Inset sidebar corner radius |
| `tree_radius` | Integer `0–20` | Corner radius for the active file tree row |
| `tree_selection_inset` | Integer `0–32` | Horizontal margin of the active row highlight (`0` spans edge-to-edge) |
| `tree_selection_shadow` | Boolean | Whether to draw a drop shadow beneath the active row highlight |
| `tree_icons` | Boolean | Whether to show file-type icons in the writing file tree |
| `tree_row_height` | Integer `24–48` | Comfortable-mode row height in the file tree (compact user preference overrides this) |
| `tabs_inside` | Boolean | Whether the tab bar is inset inside the editor card |
| `page_padding` | Integer `0–100` | Single-side Markdown reading padding (shrinks automatically in narrow windows) |
| `control_radius` / `tab_radius` | Integer `0–16` | Control and tab corner radii |
| `popup_radius` / `selection_radius` | Integer `0–24` / `0–10` | Popover and selection highlight radii |
| `density` | Enum | `"compact"` \| `"comfortable"` \| `"spacious"` |
| `status_height` | Integer `20–40` | Status bar height |
| `card_shadow` | Enum | `"none"` \| `"subtle"` \| `"elevated"` |
| `card_border_width` | Number `0–3` | Card border width |
| `tab_style` | Enum | `"joined"` \| `"pill"` (explicit user choice wins) |

## 8. `[elements.*]` Document Typography Elements

> [!IMPORTANT]
> Geometry and layout fields (scale, radius, indent, rule style, etc.) may **only** be declared in top-level `[elements.*]`. Variant tables `[light.elements.*]` and `[dark.elements.*]` may only override color fields.

| Sub-table | Allowed Fields, Enums & Ranges |
| --- | --- |
| `headings` (global) | `color` (color), `line_height` (`1.0–2.0`), `weight` (`100–900`), `align` (`"left"` \| `"center"`), `margin_top` / `margin_bottom` (`0.0–8.0` em) |
| `h1`–`h6` (per-level) | All `headings` fields plus: `scale` (`0.7–4.0`), `font` (`"heading"` \| `"body"` \| `"mono"`), `letter_spacing` (`-0.08–0.3`), `rule_color` (color), `rule_width` (`0.5–8.0`), `uppercase` (bool), `rule` (`"none"` \| `"below"` \| `"double"` \| `"left_bar"`), `badge` (`"none"` \| `"prefix"` \| `"gutter"`), `badge_bg` / `badge_color` / `badge_height` (`0.7–2.0`) / `badge_radius` (`0–16`), `bg` / `border` / `border_width` (`0–4`) / `radius` (`0–32`) / `padding_x` / `padding_y` (`0–3`) |
| `paragraph` | `first_line_indent` (`0–8`), `focus_dim` (`0.1–0.9`) |
| `blockquote` | `style` (`"bar"` \| `"plain"` \| `"tinted"`), `bar_width` / `indent` / `radius` (`0–128`), `padding_x` / `padding_y` (`0–3`), `margin_top` / `margin_bottom` (`0–8`), `color` / `bar_color` / `bg` (color) |
| `inline_code` | `color` / `bg` / `border` (color), `scale` (`0.6–1.2`), `radius` (`0–128`) |
| `code_block` | `style` (`"flat"` \| `"outline"`), `header_style` (`"default"` \| `"none"` \| `"label"` \| `"bar"` \| `"mac_dots"`), `scale` (`0.6–1.2`), `line_height` (`1.0–2.2`), `letter_spacing` (`-0.05–0.25`), `radius` (`0–128`), `border_width` (`0–4`), `padding_x` / `padding_y` (`0.2–3`), `margin_top` / `margin_bottom` (`0–8`), `bg` / `border` / `header_bg` / `lang_color` / `gutter_color` / `gutter_divider` (color) |
| `table` | `style` (`"grid"` \| `"horizontal"` \| `"striped"` \| `"grid_striped"`), `font` (`"body"` \| `"mono"`), `header_weight` (`100–900`), `scale` (`0.6–1.2`), `line_height` (`1.0–2.4`), `frame` (bool), `padding_x` / `padding_y` (`0–3` / `0–2` em), `margin_top` / `margin_bottom` (`0–8`), `outer_border_width` / `header_border_width` / `inner_border_width` (`0–4`), `radius` (`0–128`), `header_bg` / `header_color` / `stripe_bg` / `border` / `line` (color) |
| `list` | `bullet` (`"disc"` \| `"dash"` \| `"square"` \| `"twin"`), `color` (color), `indent` (`1.0–4.0`), `gap` (`0.0–1.5`) |
| `checkbox` | `size` (`0.6–1.2`), `radius` (`0–12`), `done_strike` (bool), `border` / `fill` / `check_color` / `done_color` (color) |
| `hr` | `height` (`0–128`), `margin` (`0.0–8.0` em), `color` (color) |
| `link` | `color` (color), `underline` (`"always"` \| `"hover"` \| `"none"`), `external_icon` (bool) |
| `wikilink` | `color` (color) |
| `syntax_marker` | `color` (color) |
| `math` | `align` (`"center"` \| `"left"`), `scale` (`0.8–1.5`), `rule_thickness` (`0.02–0.1`), `border_width` (`0–4`), `radius` (`0–32`), `padding_x` / `padding_y` (`0–3`), `margin_top` / `margin_bottom` (`0–8`), `color` / `bg` / `border` (color) |
| `mermaid` | `style` (`"clean"` \| `"outline"` \| `"filled"`), `font_scale` (`0.6–1.2`), `edge_width` (`0.5–3`), `edge_thick` (`1–5`), `node_radius` (`0–20`), `group_radius` / `round_radius` (`0–24`), `margin_top` / `margin_bottom` (`0–8`), `palette` (4–12 color array), `edge_color` / `edge_label_color` / `node_fill` / `node_border` / `node_text` / `group_fill` / `group_border` / `group_title` / `note_fill` / `note_border` / `head_fill` (color) |
| `strong` | `color` (color), `weight` (`100–900`) |
| `em` | `style` (`"italic"` \| `"font"`), `color` (color) |
| `mark` | `bg` / `color` (color) |
| `alerts` | `note`, `tip`, `important`, `warning`, `caution` (all colors) |

## 9. Optional Presets: `[[colorways]]` & `[[rhythms]]`

Up to **8** entries per group. Each entry's `id` must be unique within its group (1–32 chars, starting with `[a-z0-9]`, followed by `[a-z0-9-]*`); `name` and `name_zh` must be 1–48 characters.

- **`[[colorways]]`**: `id`, `name`, optional `name_zh`, plus `light` and/or `dark` palette tables matching the theme's `color_scheme` (single-mode themes provide only the matching mode; `auto` themes must provide both).
- **`[[rhythms]]`**: `id`, `name`, optional `name_zh`, `line_height` (`1.1–2.4`), `paragraph_gap` (`0.3–2.5`), and optional `content_width` (integer `480–1600`).

## 10. WCAG Contrast Thresholds

When running `cargo xtask theme check <dir> --json` or loading a theme in the desktop app, the engine composites translucent layers in actual draw order before computing contrast ratios.

### Blocking Errors

| Color Pair | Minimum Contrast |
| --- | :---: |
| `text / editor_bg`, `text_muted / editor_bg` | `4.5:1` |
| `text / group_bg` | `4.5:1` |
| `text_muted / group_bg` | `3.5:1` |
| `text / status_bar_bg`, `text / sidebar_bg` | `4.5:1` |
| `link / editor_bg`, `text_on_accent / accent_fill` | `4.5:1` |
| `text / selection` | `3.0:1` |
| `syntax.{text,keyword,builtin,string,number,function,decorator,property} / editor_bg` | `4.5:1` |
| `syntax.comment / editor_bg` | `3.5:1` |
| `ansi[i] / editor_bg` (skips `0` in dark mode, `15` in light mode) | `3.0:1` |
| Interactive controls (`button.{primary,secondary,ghost,danger,toggle}`, `sidebar.search`, `tab`, `tab.outer`, `sidebar.row`, `window.close` across states) | `4.5:1` |

### Non-Blocking Warnings

- Body text `text / editor_bg` between `4.5:1` and `7.0:1`: raising to ≥ `7:1` is recommended for long-form reading comfort.
- Dark mode `editor_bg` luminance ≤ `0.005` (near pure black).
- Missing `description`, missing `cover.webp`, or `[[fonts]]` entries without a `license`.

## See Also

- [Writing Themes](./custom-themes.md)
- [Theme Extensions](./contributes/themes.md)
- [Validation & Publishing](./publishing.md)
