# Overview

Use [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) to check and pack your extension. Host the ZIP in your own GitHub Release and submit its registration to [plinth-registry](https://github.com/DEEIX-AI/plinth-registry). Official packages and translations remain in the extensions repository.

> [!NOTE]
> Version 0.1.3 uses the official catalog. Writing templates and native panels are planned for 0.1.4 and currently require a compatible desktop development build. Choose the schema for the file you are editing.
> - [plugin.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/plugin.schema.json) — Extension manifest schema
> - [theme-v1.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v1.schema.json) — Theme manifest v1 schema
> - [registration.schema.json](https://github.com/DEEIX-AI/plinth-registry/blob/main/schemas/registration.schema.json) — Catalog registration schema

## Resource-Only Architecture

The manifest declares resources and actions. Plinth draws the controls and performs the edits. Extensions cannot execute code, request process permissions or edit notes independently.

| Contribution Point | Purpose | Guide |
| --- | --- | --- |
| `themes` | Color and typography themes (`theme.toml` or JSONC palette) | [Theme Extensions](./contributes/themes.md) |
| `styleOverlays` | Declarative style overlay TOML files layered on top of the active theme | [Theme Extensions](./contributes/themes.md) |
| `iconThemes` | Custom SVG / PNG file icons for the file tree | [Icon Themes](./contributes/icon-themes.md) |
| `localizations` | Standalone single-locale Fluent `.ftl` UI language pack | [Language Packs](./contributes/language-packs.md) |
| `templates` | One insertion command per Markdown template (0.1.4 preview) | [Writing templates](./contributes/templates.md) |
| `panels` | Optional native right sidebar panel for this package's templates (0.1.4 preview) | [Right sidebar](./contributes/templates.md) |

See [Security & Resource Model](./permissions-and-security.md) for full admission rules.

## Documentation Map

### General Reference

- [Quick Start](./quick-start.md) — Walk through copying a template, validating, packaging, local testing, and opening a catalog PR with zero Rust
- [Manifest Reference](./manifest.md) — Complete `plugin.json` field definitions and contribution point summary
- [Writing Themes](./custom-themes.md) — `theme.toml` v1 getting-started guide, light/dark modes, layout, and examples
- [Theme Tokens Reference](./theme-tokens.md) — Full field list, valid ranges, and WCAG contrast thresholds
- [Security & Resource Model](./permissions-and-security.md) — Whole-package resource admission and catalog review rules
- [Validation & Publishing](./publishing.md) — `scripts/check.py`, archive limits, Releases, and `registry/<id>.json` PRs
- [Maintenance & Releases](./maintenance.md) — Version bumps, deprecation/removal, repository moves, and official release pipelines
- [Contributing & Building](./contributing.md) — GPL-3.0 license, building from source, isolated testing, and Issue guidelines

### Contribution Points

- [Icon Themes](./contributes/icon-themes.md)
- [Language Packs](./contributes/language-packs.md)
- [Theme Extensions](./contributes/themes.md)

## Ready-Made Examples

`DEEIX-AI/plinth-extensions/examples/` includes reference packages you can copy and adapt:

| Directory | What It Demonstrates |
| --- | --- |
| `examples/plugins/warm-paper/` | Standard `plugin.json` + `theme.toml` theme extension (recommended catalog template) |
| `examples/plugins/notebook/` | JSONC color theme (`lake.json`) wrapped in `plugin.json` |
| `examples/themes/plinth.ash/` | Adaptive dual-mode local theme (`color_scheme = "auto"`) |
| `examples/themes/plinth.han/` | Single-mode Chinese typography theme (`color_scheme = "light"`) |

## See Also

- [Quick Start](./quick-start.md)
- [Manifest Reference](./manifest.md)
- [Extensions & Language Packs (User Guide)](../customization/extensions.md)
