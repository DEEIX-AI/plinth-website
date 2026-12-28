# Themes & Typography

Plinth includes five built-in themes—each supporting both light and dark appearance—along with alternate colorways, side-by-side font previews, local and online font imports, a random theme generator, and a Theme Studio for fine-tuning every dimension.

![Appearance settings showing searchable light/dark theme selectors, icon controls, font pickers, and typography sliders](../assets/settings-appearance.png)

## Five Built-In Themes

| Theme Name | Chinese Search Alias | Config ID | Style |
| --- | --- | --- | --- |
| **Default** | 默认 | `plinth.default` | Classic, clean file tree, editor card, and document typography |
| **Compass** | 尺规 | `plinth.github` | Underlined H1/H2 headings, structured grids, and striped table rows |
| **Type** | 活字 | `plinth.newsprint` | Narrow measure, warm paper tone, and serif long-form reading feel |
| **Cloud** | 云笺 | `plinth.pastel` | Four soft gradient backdrops with the editor inset as a standalone sheet |
| **Study** | 书斋 | `plinth.ignorance` | Eight colorways, inset file sidebar, double-dot lists, and compact reading rhythm |

![Switching instantly between themes and light/dark appearances](../assets/theme-switch.gif)

- When pinned to **Light** or **Dark** mode, choose the theme for that side.
- In **Auto** mode, you can assign different themes for light and dark; to let one adaptive theme follow the system appearance, pick the same name on both sides.
- Quick search supports English names, Chinese aliases, and config IDs.

## Colorways, Reading Rhythm & Theme Studio

- **Alternate colorways**: **Cloud** (Lavender / Mint / Sky / Rose) and **Study** (8 colorways) show a swatch bar beneath the theme selector. Click a swatch or use the Left/Right arrow keys to switch in place.
- **Theme Studio**: Click the colored plus button (`+`) at the end of the swatch bar to open Theme Studio. It creates an editable copy of the current theme so you can tweak colors, gradients, typography widths, and interactive accents without altering the original theme pack.
- **Global accent color override**: If a legacy config still defines a global accent override, a **Reset to Theme Accent** button appears next to the swatches to restore each theme's native accent color.
- **Deleting saved themes**: In the expanded theme list, locally saved random themes, Theme Studio copies, and manually imported theme packs each have a delete button. Confirming removes only the local theme folder and resets the appearance to default—your documents are never touched.

## Random Theme Generator

Click **Random Theme** in the appearance settings to preview a freshly generated dual-mode (`auto`) palette and typography layout across six directions: **Essay**, **Technical Manual**, **Field Notes**, **Stationery**, **Workbench**, and **Journal**.

- Switch between light and dark mode to inspect both appearances before saving.
- Inside Theme Studio, lock any dimension to re-roll only the unlocked ones.
- Click **Revert** to undo the preview, or **Save** to store it as a standalone custom theme pack in your local themes directory.

## Font Previews & Imports

- **Live specimen comparison & quick fonts**: Pick curated fonts directly from the searchable menus under **Appearance → Fonts**, or open the font picker to compare installed families side by side using the same CJK/English sample text.
- **Separate Latin & CJK overrides**: UI, Source Mode, and Markdown prose each support independent `latinFont` and `cjkFont` overrides for balanced bilingual typography.
- **Filter complete glyph coverage**: Enable the sample coverage check to quickly hide fonts missing common CJK characters or punctuation.
- **Online fonts & local imports**: Plinth ships a vetted catalog of **138 free, commercially usable open-source font families (all under SIL OFL 1.1)** covering Latin, Simplified/Traditional/Hong Kong Chinese, Japanese, Korean, Greek, and Cyrillic (including Inter, Geist, JetBrains Mono, Source Han Sans/Serif, Sarasa Gothic, LXGW WenKai, and Pretendard). No font binaries are bundled in the installer—fonts download only when selected, from pinned upstream releases checked by byte length and SHA-256 alongside their original license inside Plinth's private folder. You can also import local `.ttf`, `.otf`, and `.zip` packages without modifying your system font library.
- **Tick sliders & override precedence**: Font size, line height, paragraph spacing, and content width use interactive tick sliders with live preview. Manual adjustments override the theme's defaults; reset them to automatic to follow the active theme again.

## Importing a Local Theme Pack

If you have a community-shared standalone theme folder containing a `theme.toml` file:

- Open **Settings → Appearance** to import the theme manifest, or place it directly under your local `themes/<id>/` directory (see [Writing Themes](../developers/custom-themes.md) for exact paths).
- Importing a pack with an existing ID prompts before replacing it. Canceling preserves the original pack; confirming validates the new pack before replacing it atomically.

## Further Reading

- [Settings & Config Files](./settings-and-config.md)
- [Extensions & Language Packs](./extensions.md)
- [Writing Themes](../developers/custom-themes.md)
