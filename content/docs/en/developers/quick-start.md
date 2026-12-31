# Quick Start

This guide walks you through developing, validating, packaging, locally testing, and submitting a theme extension to the official Plinth extension catalog in minutes using **pure Python 3.11+ (no Rust installation and no Plinth source clone required)**.

## Prerequisites

1. Fork or clone [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions).
2. Confirm you have Python 3.11+ installed (`python3 --version`).
3. Prepare a public GitHub repository to host your extension source code and Release archives.

## Step 1: Copy a Starter Template

Copy [`examples/plugins/warm-paper/`](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/plugins/warm-paper) from the extensions repository into your own directory (for example, `quiet-night/`). Depending on what you are building, you can also reference [`examples/themes/plinth.ash`](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.ash) (standalone theme), [`examples/plugins/notebook`](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/plugins/notebook) (JSONC theme), or [`official/language-ja-JP`](https://github.com/DEEIX-AI/plinth-extensions/tree/main/official/language-ja-JP) (official language pack).

```text
quiet-night/
├── plugin.json     # Extension manifest (strict JSON)
├── theme.toml      # Theme colors and typography (theme.toml v1)
├── README.md       # Overview, light/dark mode notes, license, and credits
└── LICENSE         # Full license text (preserve upstream palette/font licenses)
```

Update `id` and `name` in `plugin.json`. Note that the **`plinth.*` prefix is reserved for official extensions**; community extensions should use a unique ID such as `yourname.quiet-night`:

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "yourname.quiet-night",
  "name": "Quiet Night",
  "version": "1.0.0",
  "contributes": {
    "themes": ["theme.toml"]
  }
}
```

## Step 2: Edit `theme.toml`

Set `id` to match `plugin.json`, and adjust the colors and typography as desired (see [Writing Themes](./custom-themes.md) for the full field list):

```toml
schema_version = 1
id = "yourname.quiet-night"
name = "Quiet Night"
version = "1.0.0"
author = "Your Name"
description = "A calm dark palette for late-night writing."
color_scheme = "dark"

[palette]
frame = "#111216"
card = "#181a20"
text = "#e8e8ed"
text_muted = "#9496a1"
accent = "#7d82ff"
selection = "#2a2d45"

[typography]
font_size = 16
line_height = 1.65
paragraph_gap = 0.55
content_width = 720
```

> [!TIP]
> When `[palette]` specifies all six opaque 6-digit hex RGB colors — `frame`, `card`, `text`, `text_muted`, `accent`, and `selection` — the catalog automatically generates a preview card (`themePreview`) for your theme.

## Step 3: Validate and Package Locally

From the root of your `plinth-extensions` checkout, run:

```sh
python3 scripts/check.py /path/to/quiet-night --pack /path/to/quiet-night.zip
```

The script checks all of the following in one pass:

- ZIP archive safety, entry count, and size limits
- Strict JSON formatting (no comments, duplicate keys, or trailing commas)
- Presence of `README.md` and `LICENSE`
- Core `theme.toml` fields, color formats, and valid `paragraph_gap` range
- Resource-only policy (no disallowed contributions, permissions, or out-of-bounds paths)

Once validation passes, it builds a reproducible `quiet-night.zip` and prints both the **64-character SHA-256 digest** and a copy-ready **`registry/<id>.json` template**.

> [!NOTE]
> If you also have the `DEEIX-AI/plinth` source repository cloned locally, you can additionally run `cargo xtask theme check /path/to/quiet-night --json` for a full WCAG contrast diagnostic report, or `cargo xtask theme-preview` to generate preview images.

## Step 4: Test Locally in the Desktop App

1. Open Plinth desktop and go to **Settings → Extensions**.
2. Click **Install Manually…** and select the `quiet-night.zip` archive you just created.
3. Review the details to confirm installation.
4. Go to **Settings → Appearance**, select **Quiet Night** under the dark theme (or matching mode), and verify the appearance.

## Step 5: Publish and Submit a Catalog PR

1. Push `quiet-night/` to your own public GitHub repository.
2. Create a GitHub Release matching your version number (for example, tag `v1.0.0`) and attach `quiet-night.zip`.
3. In your fork of [plinth-registry](https://github.com/DEEIX-AI/plinth-registry), **only add** `registry/yourname.quiet-night.json` (filling in your repository, Release tag, ZIP asset filename, and the SHA-256 from Step 3).
4. Open a PR against the registry. Leave the generated `index.json` and `official.rev` unchanged. Version 0.1.3 still reads the older official catalog.

See [Validation & Publishing](./publishing.md) for the complete review guidelines.

## See Also

- [Writing templates and the right sidebar](./contributes/templates.md)

- [Manifest Reference](./manifest.md)
- [Writing Themes](./custom-themes.md)
- [Icon Themes](./contributes/icon-themes.md)
- [Language Packs](./contributes/language-packs.md)
