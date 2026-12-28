# Workspaces & Files

## Open Folder or New Workspace?

- **You already have notes or want to choose their location.** Choose **Open Folder** to edit files in place. To use cloud storage, create a folder in your cloud drive first.
- **You want to start writing right away.** Choose **New Workspace** and enter a name. Plinth creates a local folder with a welcome note. Include the [built-in workspace folder](./data-and-backups.md) when moving computers.

Removing a folder from the favorites list keeps its files on disk. Open that folder again to continue editing.

![Workspace view with the file tree on the left alongside the document editor and unified search across nested note folders](../assets/workspace.png)

## Open and Add Folders Side by Side

- **Open a single folder**: Choose **Open Folder…** from the Start page, press `⌘O` / `Ctrl+O`, or run `plinth .`.
- **Drag and drop a folder**: Drop any folder anywhere on the window and Plinth will ask whether to:
  - **Add to current workspace**: Useful when working across separate folders like "Product Docs," "Technical Specs," and "Meeting Notes" while sharing one full-text search and Open Quickly index.
  - **Replace current workspace**: Switch to a completely separate project.
- **Manage multiple workspaces**: Run `plinth workspaces` in a terminal to list registered workspaces, and `plinth workspaces "Name"` to jump straight into one (see [Command Line & URIs](../guides/command-line.md)).

## File and Folder Operations

- **Create / Rename**: Use the new-item buttons at the top of the file tree or the context menu. When you rename a file, Plinth automatically updates relative links, reference-style links, and `[[WikiLinks]]` that point to it across the workspace.
- **Drag and drop & cross-workspace "Move to…"**: Drag notes directly into a target subfolder, or choose **Move to…** from the context menu to move them to another folder—or even another registered workspace.
- **Before deleting**, check the configured destination. The system Trash and the workspace’s `.trash/` are separate locations. Keep a backup of important files.
- **Hide irrelevant directories**: Configure `files.exclude` in workspace settings or `config.json` to hide build artifacts, dependencies, or hidden system files:

```json
{
  "files": {
    "exclude": [".git", ".DS_Store", "node_modules", "target"]
  }
}
```

## Workspace Settings Page

Open **Settings → Workspace** to view and adjust exclusion rules, file tree behavior, and default attachment folder policies for the current workspace in one place.

![Workspace settings page centralizing file exclusion rules, file tree interactions, and related preferences](../assets/settings-workspace.png)

## Common File Tree Settings

| Key | Type | Description |
| --- | --- | --- |
| `tree.compactFolders` | Boolean | Collapse single-child folder chains into compact paths |
| `tree.confirmDragAndDrop` | Boolean | Ask for confirmation before moving files via drag and drop |
| `tree.previewOnClick` | Boolean | Open files in a temporary preview tab on single click |
| `editor.restoreFolder` | Boolean | Automatically reopen the last workspace when Plinth launches |
| `files.exclude` | String array | Paths or patterns hidden from the file tree and full-text search |

## See Also

- [Sidebar, File Tree & Outline](../interface/sidebar-and-outline.md)
- [Search & Replace](./search-and-replace.md)
- [File Previews](./file-previews.md)
- [Auto Save, Recovery & Conflicts](./autosave-and-conflicts.md)
