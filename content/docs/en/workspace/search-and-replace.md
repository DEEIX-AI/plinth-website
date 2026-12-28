# Search & Replace

Plinth provides three levels of search—current document, entire workspace, and cross-file batch replace—all backed by a fast local index and live disk filtering so results return instantly even offline.

## Quick Reference

| Scope | Action | IDEA Keymap (macOS) | VS Code Keymap (macOS) |
| --- | --- | --- | --- |
| **Current document** | Find / Replace | `⌘F` | `⌘F` |
| **Entire workspace** | Find in files | `⇧⌘F` | `⇧⌘F` |
| **Entire workspace** | Replace in files | `⇧⌘R` | `⇧⌘H` |
| **Entire workspace** | Open Quickly (titles + body) | `⌘P` / double-tap `Shift` | `⌘P` |

(On Windows and Linux, replace `⌘` with `Ctrl`.)

## Find in Current Document

Press `⌘F` to open the compact find bar at the top of the editor:

![Current document find bar highlighting all matches with quick next and previous navigation](../assets/find-bar.png)

- Highlights every match in real time and shows your current position (for example, match 2 of 8).
- Press `Enter` / `Shift+Enter` to cycle through matches; press `Esc` to close the bar.
- Toggle case sensitivity, whole-word matching, or regular expressions as needed.

## Find in Workspace

Press `⇧⌘F` to open the cross-file search panel, which searches **every folder currently added to the workspace**:

![Find in files panel grouping matching lines and context snippets by file](../assets/find-in-files.png)

- **Smart exclusions**: Automatically skips directories ignored by `.gitignore` and `files.exclude` (such as `.git`, `node_modules`, and build outputs), keeping results clean and responsive even in large repositories.
- **Instant context jumps**: Click any result line to open the document and scroll straight to the matching location.
- **Title filtering**: Combine with the "Titles only" toggle in [Open Quickly](../interface/command-palette.md) to narrow results fast.

## Replace in Workspace

Press `⇧⌘R` (VS Code keymap: `⇧⌘H`) to expand the replacement field and update terminology, API names, or old link prefixes across multiple files:

![Replace in files panel allowing review of affected files and match counts before executing](../assets/replace-in-files.png)

> [!WARNING]
> Before running a multi-file batch replace, make sure your workspace is tracked by Git or backed up. When updating links after moving files, prefer renaming in the file tree or running `plinth mv` (which supports `--dry-run` previews)—both are safer and more accurate than regex replacement.

## See Also

- [Command Palette & Open Quickly](../interface/command-palette.md)
- [Workspaces & Files](./folders-and-files.md)
- [Auto Save, Recovery & Conflicts](./autosave-and-conflicts.md)
