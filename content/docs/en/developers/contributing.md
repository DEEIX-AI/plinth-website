# Contributing & Building

Plinth is open source under **GPL-3.0**. Whether you want to fix a bug, improve the Chinese or English docs, craft a community theme, or contribute to the core Rust engine, you are welcome to join in.

- **Main repository**: [DEEIX-AI/plinth](https://github.com/DEEIX-AI/plinth)
- **Extensions & localization repository**: [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions)
- Submit, update and withdraw community listings in [plinth-registry](https://github.com/DEEIX-AI/plinth-registry)
- **Issues & feature discussions**: [GitHub Issues](https://github.com/DEEIX-AI/plinth/issues)
- **Community chat**: [Discord](https://discord.gg/NMf4zrCscg)

## Building Plinth from Source

1. Install `rustup` and your operating system's native build dependencies (`rust-toolchain.toml` at the repository root selects the pinned Rust toolchain automatically).
2. Build the main application and the built-in terminal helper `plinth-pty` from the repository root:

```sh
cargo build --locked -p plinth -p plinth-pty
```

3. Launch an isolated instance against the bundled sample notes folder so your personal config and recent projects stay untouched:

```sh
cargo run --locked -p plinth -- --new-instance "examples/inside-plinth/Plinth Notes"
```

On macOS, you can also run `python3 scripts/dev.py` to launch an isolated dev build that rebuilds automatically when files change.

## Running the Full Experimental Build (L1 Extensions)

To develop or test L1 extension capabilities such as `commands`, `formatters`, or `languageServers` locally:

```sh
cargo run --locked -p plinth --features plinth-app/experimental-modules -- --new-instance
```

## Isolated Testing & Data Safety

- When debugging or reproducing bugs, prefer the sample workspace at `examples/inside-plinth/Plinth Notes`.
- Before running `cargo xtask plugin install` or extension tests, prepare a separate temporary data directory so test artifacts do not pollute your everyday `~/.config/plinth` or installed themes and extensions.

## Key Crates at a Glance

| Crate | Responsibility |
| --- | --- |
| `plinth-app` | Desktop app, window layout, Settings, workspaces, and extension management UI |
| `plinth-editor` / `plinth-richtext` | Editing kernel, Live Preview decorations, and text layout |
| `plinth-markdown` / `plinth-typeset` / `plinth-render` | Markdown parsing, typesetting, and offline rendering |
| `plinth-theme` | `theme.toml` v1 parsing, interactive color derivation, contrast checks, and random themes |
| `plinth-plugin` / `plinth-ext` | Extension manifests, L0/L1 admission checks, icon themes, and language pack loading |
| `plinth-i18n` | Fluent localization runtime and translation baseline exporter |
| `plinth-config` / `plinth-backend` / `plinth-watch` | Config storage, atomic file I/O, and filesystem watching |
| `plinth-pty` | Built-in terminal helper process |

## Issue & PR Guidelines

- **Include reproduction details**: OS and architecture, Plinth version, keymap preset, minimal repro steps, expected behavior, and actual behavior.
- **Scrub private data**: Before posting screenshots, configs, or logs, remove personal absolute paths, usernames, email addresses, internal URLs, tokens/keys, and unrelated private content.
- **Keep PRs focused**: Aim for one clear goal per PR, and include the local verification commands you ran along with their results.

## Documentation, Style Guide & Bilingual Glossary

The user and developer docs live in `plinth-site` under `content/docs/zh/` and `content/docs/en/` (navigation is defined in `src/lib/docs/manifest.ts`). Before fixing typos, adding examples, or translating docs, align with the conventions below:

### Core English–Chinese Terminology

| English | Standardized Chinese | Notes |
| --- | --- | --- |
| Workspace | 工作区 | A local folder on disk (do not call it a "vault" or "library") |
| Start Page | 起始页 | Lightweight landing page shown in a new tab |
| Live Preview | 实时排版 | Default WYSIWYG Markdown editing mode |
| Source Mode | 源码模式 | Plain-text Markdown editing mode |
| Command Palette | 命令面板 | Global searchable command list |
| Open Quickly | 快速打开 | Quick jump by filename and heading |
| Outline | 大纲 | Left-side Linear-style tick rail and docked heading tree |
| Split View | 分屏视图 | Side-by-side editing or previewing of multiple documents |
| Front Matter | YAML 笔记属性 | Metadata block delimited by `---` at the top of a note |
| WikiLinks | 双链 | Internal links written as `[[note]]` |
| Extension | 扩展 | Umbrella term for plugins, themes, icons, and language packs |
| Colorway / Rhythm | 配色 / 阅读节奏 | Built-in palette variants and line-spacing presets in a theme |

### Writing & Formatting Conventions

- **Cross-platform shortcuts**: List both macOS and Windows/Linux shortcuts (for example, `⌘K` / `Ctrl+K`).
- **Markdown bold boundaries (Chinese)**: Avoid placing fullwidth Chinese brackets or quotes immediately outside `**...**` adjacent to CJK characters; write `「**词**」` or `（**词**）` instead so CommonMark parses them reliably.
- **Match shipped behavior**: Document only features available in released builds; clearly label experimental capabilities that are not enabled by default.
- **Local checks**: From the `plinth-site` root, run `pnpm run test:site && pnpm run typecheck && pnpm run test:languages` to confirm all links, images, and headings pass validation.

## See Also

- [Overview](./overview.md)
- [Theme Tokens Reference](./theme-tokens.md)
- [Validation & Publishing](./publishing.md)
- [Troubleshooting](../guides/troubleshooting.md)
