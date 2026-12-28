# Tabs & Split View

When drafting specs, editing docs, or checking numbers, you often need two or three files visible at once. Plinth supports preview vs. persistent tabs, four-way drag-to-split, and side-by-side multi-format viewing.

## Preview Tabs & Persistent Tabs

- **Preview tabs (italic title)**: Clicking a file in the sidebar reuses a single temporary preview tab so you can skim through a dozen notes without filling up the tab bar.
- **Pin as persistent tab**: Double-click the file in the sidebar, double-click the preview tab title, or start editing the document to pin it permanently.
- **Always open persistent tabs**: If you prefer every click to open a new permanent tab, enable `ui.persistentTabs: true` in Settings.

## Split View (Horizontal & Vertical)

No nested menus required—just drag and drop:

1. Drag a note from the **left file tree**, or drag any file straight from **Finder / File Explorer**.
2. Move it toward the **left, right, top, or bottom edge** of the editor area until the drop highlight appears, then release to split in that direction.
3. You can also drag an already open tab into another pane, or right-click a tab and choose **Split Right / Split Down**.

![Dragging a file to an editor edge to quickly open a split pane](../assets/split-panes.gif)

![Side-by-side split view showing two related documents or reference files](../assets/split-panes.png)

## Practical Split Combinations

- **Note + data**: Draft meeting notes or reports on the left while viewing a `.csv` or `.json` file on the right (see [File Previews](../workspace/file-previews.md)).
- **Translation + source**: Write your translation on the left with the original Markdown on the right. On macOS and Windows, you can also [preview a PDF](../workspace/file-previews.md) in that pane.
- **Live Preview + Source**: Open the same note in two panes—Live Preview on one side and Source Mode (`⌘/`) on the other—great for debugging complex tables, YAML, or math syntax.

## Tab Navigation & Management

- Close the active tab: `⌘W` / `Ctrl+W`.
- Switch adjacent tabs: Use the Command Palette or customize bindings in Shortcuts.
- **Protect unsaved work**: When `editor.confirmClose` is enabled, closing an unsaved tab prompts you to save or discard. When `editor.hotExit` is enabled, unsaved drafts carry over safely to your next launch.
- **Return to Start Page**: Closing all document tabs returns the window to the Start Page (new tab), ready for a quick search or new note.

> [!TIP]
> On inset-paper themes such as `Cloud`, a single pane with the sidebar open displays a rounded paper card; collapsing the sidebar or entering split view expands the surface edge-to-edge to maximize horizontal space.

## Further Reading

- [File Previews](../workspace/file-previews.md)
- [Window & Title Bar](./window.md)
- [Keyboard Shortcuts](../customization/shortcuts.md)
