# Sidebar, File Tree & Outline

The left sidebar is your main entry point for moving around a workspace. Its top bar combines the **workspace switcher**, **unified search** (magnifying glass), and **new menu**, while the body switches between the **File Tree** and **Document Outline**.

## Sidebar Header Controls

- **Workspace switcher**: Click the active workspace name to switch between open or recent vaults, or mount multiple folders side by side in the same workspace.
- **Unified search button**: Located next to the new menu; clicking opens Open Quickly / full-text search immediately. Hover to see the shortcut for your active keymap.
- **New menu**: Quickly create a `.md` note, subfolder, or open the folder import action.

## Browsing & Organizing in the File Tree

![File tree context menu showing New, Rename, Move to, and Reveal in File Manager actions](../assets/file-tree-menu.png)

Most day-to-day organization happens right inside the file tree:

- **Single click vs. double click**: A single click opens a file in a preview tab (disable with `tree.previewOnClick`). Double-clicking or starting to edit pins it as a permanent tab.
- **Drag to move or split**: Drag files directly into subfolders to reorganize, or drag them onto any edge of the editor area to create a split pane. Configure the move confirmation dialog with `tree.confirmDragAndDrop`.
- **Compact folders**: Enable `tree.compactFolders` to collapse single-child directory chains (such as `docs/zh/notes`) onto one compact line, saving vertical space.
- **Icon styles**: On macOS, Plinth defaults to native system file icons, and you can also switch to bundled theme icons or installed [icon theme extensions](../customization/extensions.md).

## Common Context Menu Actions

| Action | Description |
| --- | --- |
| **New File / New Folder** | Create directly inside the selected folder |
| **Rename** | Rename the item and automatically update workspace links referencing it |
| **Move to…** | Safely move files within the current workspace or **across workspaces** |
| **Reveal in Finder / Explorer** | Locate the real file on disk |
| **Copy Path / Copy Relative Path** | Copy cleanly for notes or terminal commands |
| **Move to Trash / Recycle Bin** | Safe deletion; recoverable from your OS trash |

## Document Outline (Minimal Tick Rail & Pinned Dock)

For Markdown documents with **at least 2 headings**, Plinth renders an unobtrusive Linear-style outline with three states:

1. **Minimal tick rail (default)**: Only subtle horizontal tick marks appear along the left margin, taking almost no horizontal space.
2. **Hover popover card**: Move the cursor over the tick rail to reveal the full heading tree card; click any heading to scroll smoothly to that section.
3. **Pinned sidebar dock**: Click the pin button in the top-right corner of the card (or press `⌘7` / toggle via Command Palette) to dock the outline cleanly on the left without crowding your text. On narrow windows, it automatically collapses back to the tick rail.

![Document outline popover card showing heading hierarchy and highlighting the current section](../assets/outline.png)

![Outline indicator tracking your active section as you scroll through a long document](../assets/outline-scroll.gif)

> [!TIP]
> When you double-click a standalone `.md` file (outside any workspace), Plinth automatically opens the left sidebar in Outline view so long documents are easy to read and review.

## Further Reading

- [Workspaces & Files](../workspace/folders-and-files.md)
- [Tabs & Split View](./tabs-and-splits.md)
- [Command Palette & Open Quickly](./command-palette.md)
