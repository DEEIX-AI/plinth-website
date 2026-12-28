# Where are my notes, settings and backups?

Open a saved note and run **Show Current File in Folder** from the [command palette](../interface/command-palette.md). If you use several workspaces, the [command-line tool](../guides/command-line.md) can list their registered paths with `plinth workspaces`.

## Locate your notes

**Open Folder** edits files in place. Here’s one example. Your image folder depends on your [attachment settings](../writing/images.md).

```text
Trip/
├── Plan.md
├── Packing.md
├── Images/
│   └── Ticket.png
└── .plinth/
    └── config.json    Optional workspace settings
```

**New Workspace** creates a folder in the local state directory. The `workspaces/` folder may contain your only copy of those notes. Copying `workspaces.json` alone saves the list of workspaces without their contents.

## Locate application data

On macOS, open Finder, press `⇧⌘G` and paste `~/Library/Application Support/Plinth/`. Some folders appear only after you use the corresponding feature.

```text
~/Library/Application Support/Plinth/
├── workspaces/          Files in built-in workspaces
│   └── Trip/            Example workspace
│       └── Plan.md
├── workspaces.json      Workspace list
├── config.json          User settings
├── themes/              Custom themes
├── extensions/          Installed extensions
├── fonts/               Imported fonts
├── backups/             Unsaved edits
├── discarded-drafts/    Drafts kept after Don’t Save
└── local-history/       Earlier versions of saved files
```

- **Windows installer** — Enter `%LOCALAPPDATA%\Plinth\workspaces` in File Explorer for built-in notes. Find settings, themes and extensions in `%APPDATA%\Plinth`.
- **Linux** — Look in `~/.local/state/plinth/workspaces/` for built-in notes and `~/.config/plinth/` for settings. See the table below for XDG overrides.
- **Portable Windows** — Check `data` next to `plinth.exe`. New installations use `data\state\workspaces` and `data\config\config.json`. Older ones may use `data\workspaces` and `data\config.json`.

## Before moving, reinstalling or freeing up space

1. Save drafts you want to keep. If edits are missing, [check drafts and earlier versions](./autosave-and-conflicts.md) first.
2. Quit Plinth. Copy each external note folder and the built-in `workspaces/` directory to a separate location. Include attachments stored elsewhere.
3. Open a few notes from the copy. Check images and links between folders. Copy `config.json` and custom resources if you want your preferences as well.

**Keep the application data folder intact when clearing caches.** Cloud services can sync deletions. Keep an independent backup you can restore.

## Default paths by platform

Run `plinth config path` to check the active configuration file. These defaults apply unless you override them.

| Layer | macOS | Windows (Installer) | Linux (XDG) |
| --- | --- | --- | --- |
| **Config, themes, extensions**<br>(`config.json`, `themes/`, `extensions/`) | `~/Library/Application Support/Plinth/` | `%APPDATA%\Plinth\` | `$XDG_CONFIG_HOME/plinth/`<br>(default `~/.config/plinth/`) |
| **State & recovery data**<br>(`workspaces/`, `backups/`, `discarded-drafts/`, `local-history/`) | `~/Library/Application Support/Plinth/` | `%LOCALAPPDATA%\Plinth\` | `$XDG_STATE_HOME/plinth/`<br>(default `~/.local/state/plinth/`) |
| **Persistent assets**<br>(private fonts `fonts/`) | `~/Library/Application Support/Plinth/fonts/` | `%LOCALAPPDATA%\Plinth\fonts\` | `$XDG_DATA_HOME/plinth/fonts/`<br>(default `~/.local/share/plinth/fonts/`) |
| **Rebuildable cache** | `~/Library/Caches/io.github.loosand.plinth/` | `%LOCALAPPDATA%\Plinth\Cache\` | `$XDG_CACHE_HOME/plinth/`<br>(default `~/.cache/plinth/`) |
| **Logs & crash records** | `~/Library/Logs/Plinth/` | `%LOCALAPPDATA%\Plinth\Logs\` | `$XDG_STATE_HOME/plinth/logs/` |
| **Single-instance locks** | `$TMPDIR/plinth-<uid>/locks/` | `%TEMP%\Plinth\locks\` | `$XDG_RUNTIME_DIR/plinth/locks/`<br>(fallback `/tmp/plinth-<uid>/locks/`) |

**macOS casing**: If a legacy `~/Library/Application Support/plinth/` folder already exists and the capitalized directory does not, Plinth continues using the legacy name for smooth compatibility.

### Environment Variable Overrides (Debugging & Sandboxing)

To launch a clean instance without touching your everyday data, override storage locations via environment variables (per-layer variables take precedence over `PLINTH_DATA_ROOT`):

- Root override: `PLINTH_DATA_ROOT` (automatically organized into `config/`, `state/`, `cache/`, `logs/`, and `runtime/`)
- Per-layer overrides: `PLINTH_CONFIG_DIR`, `PLINTH_STATE_DIR`, `PLINTH_CACHE_DIR`, `PLINTH_LOGS_DIR`, `PLINTH_RUNTIME_DIR`, `PLINTH_LOCK_DIR`

See [Troubleshooting](../guides/troubleshooting.md) for ready-to-run diagnostic commands.

## Workspace settings and Git

[Workspace settings](../customization/settings-and-config.md) live in `.plinth/config.json`. Check for personal paths before sharing. Inspect hidden files before choosing what to track.

### Recommended `.gitignore` Template for Note Vaults

```gitignore
# Plinth local caches, history, and temp files
.plinth/cache/
.plinth/history/
.plinth/attribution/
*.tmp
*.bak

# OS metadata
.DS_Store
Thumbs.db
```

## Supported File Formats

| Category | Extensions | How It Opens / Previews |
| --- | --- | --- |
| **Markdown documents** | `.md`, `.markdown`, `.mdown`, `.mkd`, `.mkdn` | Live Preview / Source Mode toggle (`⌘/` / `Ctrl+/`) |
| **Data tables** | `.csv`, `.tsv` | Built-in structured table preview and source editing |
| **Structured config** | `.json` | Built-in structure preview and syntax-highlighted editing |
| **Vectors & diagrams** | `.svg`, `.mmd`, `.mermaid` | Built-in vector / Mermaid rendering alongside source |
| **Database views** | `.base` | Built-in table preview compatible with Obsidian Bases |
| **Static web pages** | `.html`, `.htm` | Read-only document preview (no external scripts executed; one-click open in browser) |
| **Raster images** | `.png`, `.jpg` / `.jpeg` / `.jpe` / `.jfif`, `.gif`, `.webp`, `.bmp`, `.ico` | Built-in native image viewer |
| **Code & plain text** | Common programming languages, `.toml`, `.yaml`, `.txt`, etc. | Local syntax-highlighted text editor |
| **PDF documents** | `.pdf` | Preview pages in a pane on macOS and Windows. On Linux, open the file in a PDF reader. |
| **Other binaries** | audio/video, archives, etc. | Prompts or opens with the system default application |

> [!TIP]
> For preview shortcuts and side-by-side reference workflows, see [File Previews](./file-previews.md).

## See Also

- [Auto Save, Recovery & Conflicts](./autosave-and-conflicts.md)
- [Export, Cloud Drives & Git](./export-and-sync.md)
- [File Previews](./file-previews.md)
- [Settings & Config Files](../customization/settings-and-config.md)
- [Troubleshooting](../guides/troubleshooting.md)
