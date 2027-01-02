# Overview

Use [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) to check and pack your extension. Host the ZIP in your own GitHub Release and submit its registration to [plinth-registry](https://github.com/DEEIX-AI/plinth-registry). Official packages and translations remain in the extensions repository.

> [!NOTE]
> [Plinth Registry](https://github.com/DEEIX-AI/plinth-registry) lists official and community packages.
> - [plugin.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/plugin.schema.json) — Extension manifest schema
> - [theme-v2.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v2.schema.json) — Theme manifest v2 schema
> - [registration.schema.json](https://github.com/DEEIX-AI/plinth-registry/blob/main/schemas/registration.schema.json) — Catalog registration schema

## Resource-Only Architecture

The manifest declares resources and actions. Plinth draws the controls and performs the edits. Extensions cannot execute code, request process permissions or edit notes independently.

| Contribution Point | Purpose | Guide |
| --- | --- | --- |
| `themes` | Color and typography themes (`theme.toml` or JSONC palette) | [Theme Extensions](./contributes/themes.md) |
| `styleOverlays` | Declarative style overlay TOML files layered on top of the active theme | [Theme Extensions](./contributes/themes.md) |
| `iconThemes` | Custom SVG / PNG file icons for the file tree | [Icon Themes](./contributes/icon-themes.md) |
| `localizations` | Standalone single-locale Fluent `.ftl` UI language pack | [Language Packs](./contributes/language-packs.md) |
| `templates` | One insertion command per Markdown template | [Writing templates](./contributes/templates.md) |
| `panels` | Optional native right sidebar panel for this package's templates | [Right sidebar](./contributes/templates.md) |

See [Security & Resource Model](./permissions-and-security.md) for full admission rules.

## Documentation Map

### General Reference

- [Quick Start](./quick-start.md) — Walk through creating a project, validating, packaging, local testing, and opening a catalog PR with zero Rust
- [Manifest Reference](./manifest.md) — Complete `plugin.json` field definitions and contribution point summary
- [Writing Themes](./custom-themes.md) — `theme.toml` v2 getting-started guide, light/dark modes, layout, and examples
- [Theme Tokens Reference](./theme-tokens.md) — Full field list, valid ranges, and WCAG contrast thresholds
- [Security & Resource Model](./permissions-and-security.md) — Whole-package resource admission and catalog review rules
- [Validation & Publishing](./publishing.md) — `scripts/check.py`, archive limits, Releases, and `plugins/<id>.json` PRs
- [Maintenance & Releases](./maintenance.md) — Version bumps, deprecation/removal, repository moves, and official release pipelines
- [Contributing & Building](./contributing.md) — GPL-3.0 license, building from source, isolated testing, and Issue guidelines

### Contribution Points

- [Icon Themes](./contributes/icon-themes.md)
- [Language Packs](./contributes/language-packs.md)
- [Theme Extensions](./contributes/themes.md)

## Create a project

In **Settings → Extensions → … → New Extension Project**, choose a color theme, style overlay, file icon set or writing template. Name the folder with your extension ID, such as `writer.paper`. Plinth opens `plugin.json` and leaves the project uninstalled.

## See Also

- [Quick Start](./quick-start.md)
- [Manifest Reference](./manifest.md)
- [Extensions & Language Packs (User Guide)](../customization/extensions.md)
