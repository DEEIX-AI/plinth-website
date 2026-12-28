# Icon Themes

`iconThemes` provides custom PNG or standalone SVG icons for files and folders in the left workspace file tree.

## 1. Declare in `plugin.json`

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "example.paper",
  "name": "Paper Icons",
  "version": "1.0.0",
  "contributes": {
    "iconThemes": [
      { "id": "paper", "label": "Paper", "path": "theme.json" }
    ]
  }
}
```

- `id`: Unique icon theme identifier within the package.
- `label`: Name shown in the **Settings → Appearance → File Icons** dropdown (supports `%key%` localization placeholders).
- `path`: Path to the mapping JSON file relative to the extension root, using `/` separators.

## 2. Write the Icon Mapping File (`theme.json`)

The mapping file supports three scopes—`defaults`, `light`, and `dark`. All icon paths are resolved relative to the **directory containing the mapping file**:

```json
{
  "defaults": {
    "file": "file.svg",
    "fileNames": {
      "README.md": "readme.svg",
      "CHANGELOG.md": "changelog.svg"
    },
    "fileExtensions": {
      "md": "paper.svg",
      "markdown": "paper.svg",
      "json": "json.svg",
      "toml": "toml.svg",
      "pdf": "pdf.svg"
    },
    "folder": "folder.svg",
    "folderExpanded": "folder-open.svg",
    "folderNames": {
      "assets": "assets.png",
      "docs": "docs.svg"
    },
    "folderNamesExpanded": {
      "assets": "assets-open.png",
      "docs": "docs-open.svg"
    }
  },
  "dark": {
    "fileExtensions": {
      "md": "paper-dark.svg"
    }
  }
}
```

## 3. Matching Priority and Fallback Rules

- **File matching order**:
  1. Full filename in `fileNames` (**case-sensitive**)
  2. Final extension in `fileExtensions` (**ASCII case-insensitive**; still matches when `.md` extensions are hidden in the UI)
  3. Generic file icon `file`
- **Expanded folder matching order**:
  1. Specific expanded folder icon in `folderNamesExpanded`
  2. Specific collapsed folder icon in `folderNames`
  3. Generic expanded folder icon `folderExpanded`
  4. Generic collapsed folder icon `folder`
- **Light/dark overrides**: At each step, Plinth checks `light` or `dark` for the current appearance first, then falls back to `defaults`, and finally to the built-in icon.

## 4. Limits and SVG Security Restrictions

| Check | Limit / Rule |
| --- | --- |
| Max icon themes per package | `32` |
| Max distinct icon files per package | `512` |
| Max mapping entries per package | `8,192` |
| Max size per icon file | ≤ `256 KiB` |
| PNG dimensions | ≤ `1,024 px` per side |
| SVG security requirements | Must be standalone vector files; nested images, `<script>`, `foreignObject`, and `<use>` are **forbidden** |

## 5. User Selection and Config Storage

When a user selects your icon theme in **Settings → Appearance → File Icons**, Plinth saves it under `ui.fileIconTheme` with the value `<pluginId>:<iconThemeId>` (for example, `"example.paper:paper"`). Switching back to built-in icons or macOS system icons clears this key.

## 6. Validate and Test Locally

```sh
# Zero-compile validation and packaging
python3 scripts/check.py /path/to/my-icons --pack /path/to/my-icons.zip

# If you have the Plinth source locally, scaffold an icon theme package quickly
cargo xtask plugin new target/paper --id example.paper
cargo xtask plugin check target/paper --json
```

## Further Reading

- **Scaffolding and examples**: With the Plinth source, run `cargo xtask plugin new target/paper --id example.paper` to generate a standard icon theme package, or browse the directory layout and validation scripts in the [plinth-extensions repository](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples).
- [Manifest Reference](../manifest.md)
- [Validation & Publishing](../publishing.md)
- [Security & Resource Model](../permissions-and-security.md)
