# Manifest Reference

Every Plinth extension package must include a `plugin.json` manifest at its root, and the installed folder name must match `id` exactly.

The full Draft 2020-12 schema is available at [plugin.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/plugin.schema.json) (kept in sync with `DEEIX-AI/plinth`). If you have the Plinth source locally, you can also export the latest definition with `cargo xtask plugin schema`.

> [!IMPORTANT]
> Local manual installation in the desktop app accepts JSONC (comments and trailing commas), but **`plugin.json` inside a release ZIP submitted to the official catalog must be strict JSON** (no comments, duplicate keys, or trailing commas) and no larger than `256 KiB`.

## Top-Level Fields (Strict Schema)

The package manifest describes capabilities. Put the minimum desktop version (`minPlinth`), release location and digest in the separate [catalog registration](./publishing.md).

| Field | Required | Type / Exact Constraint | Description |
| --- | :---: | --- | --- |
| `$schema` | No | String | Recommended URL pointing to `schemas/plugin.schema.json` for editor autocomplete and validation (ignored at runtime) |
| `id` | **Yes** | String (catalog limit ≤ 80 chars) | Unique identifier matching `^[a-z0-9][a-z0-9_-]*(?:\.[a-z0-9][a-z0-9_-]*)+$`; `plinth.*` is reserved for official extensions |
| `name` | **Yes** | String (`localized`) | Display name; plain text or a `%key%` reference to `locales/*.json` |
| `version` | **Yes** | String (SemVer) | Catalog submissions must use strict `MAJOR.MINOR.PATCH`; any byte change to the package requires a version bump |
| `description` | No | String (`localized`) | Short description shown on the Extensions page; supports `%key%` |
| `platforms` | No | Unique enum array (≥ 1 item) | Optional operating system filter: `"macos"`, `"linux"`, `"windows"` |
| `contributes` | No\* | Object (no unknown keys) | Declares the resource contributions provided by the extension (\*usable extensions must declare at least one valid contribution) |

> [!NOTE]
> For backward compatibility with previously published language packs, Plinth silently ignores an optional deprecated `"winc"` string and an empty `"permissions": []` array. New extensions should omit both fields; any non-empty `"permissions"` array is rejected.

### Key Reusable Definitions (`$defs`)

- **`relativePath` (safe relative path)**: All package-internal paths must use `/` separators, must not start with `/`, must not contain backslashes `\`, and must not contain `.` or `..` segments.
- **`localized` (localization reference)**: Uses `%key%` syntax to reference keys in `locales/<BCP47>.json`, where `key` matches `^[A-Za-z][A-Za-z0-9._-]*$`.

## `contributes` Overview

| Contribution Point | Desktop Behavior | Guide |
| --- | --- | --- |
| `themes` | Adds Plinth `theme.toml` or JSONC color themes to **Settings → Appearance** | [Theme Extensions](./contributes/themes.md) |
| `styleOverlays` | Applies declarative style overlay TOML files on top of the active theme | [Theme Extensions](./contributes/themes.md) |
| `iconThemes` | Provides custom SVG / PNG file icons for the file tree | [Icon Themes](./contributes/icon-themes.md) |
| `localizations` | Adds a single BCP 47 Fluent `.ftl` UI language pack to **Settings → General → Display Language** (must be the sole contribution in the package) | [Language Packs](./contributes/language-packs.md) |
| `templates` | One insertion command per Markdown template (0.1.4 preview) | [Writing templates](./contributes/templates.md) |
| `panels` | Optional native right sidebar panel for this package's templates (0.1.4 preview) | [Right sidebar](./contributes/templates.md) |

## Localizing Extension Metadata (`locales/*.json`)

To let your extension's name, description, and icon labels switch with Plinth's UI language, use `%key%` placeholders in your manifest and ship `locales/<BCP47>.json` files inside the package:

`plugin.json` excerpt

```json
{
  "name": "%name%",
  "contributes": {
    "iconThemes": [
      { "id": "paper", "label": "%iconLabel%", "path": "theme.json" }
    ]
  }
}
```

`locales/zh-CN.json`

```json
{
  "name": "纸墨图标",
  "iconLabel": "纸墨"
}
```

> [!NOTE]
> Use `locales/*.json` for package names, descriptions, icon labels, template titles and panel titles. UI language packs use a separate `localizations` contribution and Fluent files.

## Key Diagnostic Fields (`cargo xtask plugin check <zip>`)

When running in a source checkout, the diagnostic report includes:

- `compatible`: Whether the package satisfies platform constraints.
- `canActivate`: Whether the package passes resource admission and has loadable assets.
- `resourceIssue`: `null` if the package satisfies resource-only rules; otherwise explains why it was rejected.
- `themes` / `styleOverlays` / `iconThemes` / `localizations`: Loaded assets and translation coverage diagnostics.
- Development builds also report `templates`, `panels` and the local example flag `developmentOnly`.

## See Also

- [Overview](./overview.md)
- [Security & Resource Model](./permissions-and-security.md)
- [Validation & Publishing](./publishing.md)
