# Export, Cloud Drives & Git

Plinth ships a native, zero-dependency export pipeline while keeping your notes as plain files in ordinary folders—ready to hand off to whichever cloud drive or Git repository you trust for multi-device sync and version history.

## Four Native Export Formats

Choose **File → Export** from the menu bar, or search for "Export" in the Command Palette, to export in any of these formats:

| Format | Best For | Key Features |
| --- | --- | --- |
| **PDF** | Printing, archival, formal review, email attachments | Preserves your active theme colors and typography, vector text, math, diagrams, and outline bookmarks |
| **HTML** | Single-file sharing, offline reading, blog drafts | Inlines styles and relative local images into a single `.html` file by default so nothing breaks when shared |
| **Long PNG** | Mobile reading, chat sharing, social posts | Exports a sharp, WYSIWYG scrolling image sized to a comfortable reading column |
| **Markdown** | Publishing, migration, static site builds | Produces clean standard `.md` output and organizes referenced relative image assets |

![Export settings page for configuring PDF page size, HTML asset inlining, and Markdown front matter options](../assets/settings-export.png)

## Export Settings

Adjust default export options under **Settings → Export** (stored under `export.*` in `config.json`):

- **PDF page size** (`export.pdfPageSize`): Choose `a4`, `letter`, or `a5`.
- **Inline HTML assets** (`export.htmlInlineAssets`): Keep enabled when sending a standalone `.html` file; turn off when hosting inside an existing static site to keep file sizes smaller.
- **Include Markdown front matter** (`export.markdownFrontMatter`): Turn off when publishing to platforms that do not support YAML front matter so the leading `---` block is stripped automatically.

> [!TIP]
> Exports inherit your active theme's color palette. For a white-background print copy, switch temporarily to a light theme under **Settings → Appearance** before exporting to PDF. External asset validation also prevents exports from accidentally accessing files outside allowed local paths.

## Cloud Drive Sync

Simply open a folder inside your cloud storage directory with Plinth:

- **iCloud Drive** (macOS / Windows)
- **OneDrive**, **Dropbox**, **Google Drive**
- **Syncthing** or locally mounted WebDAV folders

When the window moves to the background, Plinth pauses sync-status icon animations to conserve idle resources. If two devices edit the same note concurrently, [external conflict detection](./autosave-and-conflicts.md) prompts you to review the diff.

## Git Version Control & Collaboration

If your notes live in a documentation repository or blog source repo:

1. Open the Git repository root directly in Plinth; search automatically respects `.gitignore`.
2. Run `git status`, `git diff`, `git commit`, and `git push` anytime from the built-in [Terminal](../guides/terminal-and-ai.md).
3. To use Plinth as your default `git commit` editor:

```sh
export EDITOR="plinth --wait"
```

4. To move notes from the terminal while updating workspace links, preview the change first with `plinth mv --dry-run old.md new.md`.

## See Also

- [Notes, settings and backups](./data-and-backups.md)
- [Auto Save, Recovery & Conflicts](./autosave-and-conflicts.md)
- [Images & Attachments](../writing/images.md)
- [Command Line & URIs](../guides/command-line.md)
- [Terminal & AI Assistants](../guides/terminal-and-ai.md)
