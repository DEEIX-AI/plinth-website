# Window & Title Bar

Plinth's window layout is designed to stay quiet and high-density: most of the screen belongs to your writing surface, while navigation, outlines, controls, and commands stay tucked away until you summon them by mouse or keyboard.

![Plinth main window showing the left sidebar, top tab bar, editor pane, and bottom status bar](../assets/workspace.png)

## The Four Core Regions

| Region | Responsibility | Show / Hide |
| --- | --- | --- |
| **Title Bar & Tabs** | Window controls, back/forward navigation, open tabs, new-tab button, and top-right menu | Always visible; supports multiple title bar styles |
| **Left Sidebar** | Workspace switcher, unified search, file tree, and pinned document outline | `⇧⌘F12` (IDEA) / `⌘B` (VS Code) |
| **Editor & Preview Area** | Primary writing canvas, split panes, multi-format previews, and Start Page (new tab) | Always visible; adapts to window width |
| **Bottom Status Bar** | Live word count, selection stats, line/column numbers, and file/sync status | Toggle in Settings or Command Palette |

## Title Bar & Overflow Menu

- **Tabs & new tab**: Open document tabs line the top bar with a `+` button on the right to open a blank tab. Closing the last tab returns you to the workspace Start Page.
- **Top-right overflow menu**: Gathers frequently used view toggles—Source Mode, content width (synced live with **Settings → Appearance**), Export, and current-document actions.
- **Title bar appearance & sub-header**: Above each document sits a clean sub-header with back/forward arrows (`←` `→`), the document title, and a `...` menu. Reference files like CSV, JSON, and HTML add a **Source / Split / Preview** toggle right in the corner. Adjust `ui.titleBarStyle` and `ui.menuButton` under **Settings → Layout**; on macOS you can also fine-tune sidebar vibrancy opacity.
- **Settings entry**: Click the **`⚙ Settings`** button at the bottom of the left sidebar (or press `⌘,` / `Ctrl+,`) to open the dedicated Settings window.

## Narrow Windows & Responsive Layout

When you snap Plinth to one side of the screen (for instance, taking notes alongside a browser):

- The left sidebar automatically switches to a floating drawer so your reading width stays intact.
- The workspace switcher, search button, and new-file menu stay on a single row, truncating folder names gracefully to avoid overflow.
- Tabs and editor cards stay neatly aligned, and routine confirmation dialogs include a "Don't ask again" option.

## Window Restoration & Multiple Instances

- **Restore previous session**: Enable `editor.restoreFolder` and `editor.restoreWindow` under **Settings → General** to reopen your last workspace, split layout, and tabs automatically.
- **Multiple independent windows**: Use the menu to open a new window, or run `plinth --new-instance <folder>` from the terminal (see [Command Line & URIs](../guides/command-line.md)).

## Further Reading

- [Sidebar, File Tree & Outline](./sidebar-and-outline.md)
- [Tabs & Split View](./tabs-and-splits.md)
- [Themes & Typography](../customization/themes-and-typography.md)
