# Command Palette & Open Quickly

In Plinth, nearly every action and document is one keystroke away. **Command Palette** runs actions, while **Open Quickly** jumps to files and matching text—together they eliminate most menu diving and folder clicking.

## Command Palette

How to open:

- **IDEA Keymap (Default)**: `⇧⌘A` (Windows / Linux: `Ctrl+Shift+A`)
- **VS Code Keymap**: `⇧⌘P` or `F1` (Windows / Linux: `Ctrl+Shift+P` / `F1`)

![Command Palette fuzzy-matching editor actions and displaying active shortcuts](../assets/commands.png)

Common uses:

- Fuzzy-search actions in English or Chinese (for example, `source`, `export`, `theme`, `terminal`, or `clean images`).
- Each command lists its current shortcut on the right, making the palette the easiest way to learn keybindings as you work.
- Installed themes and extensions can be managed quickly from Settings via the palette.

## Open Quickly (Search Everywhere)

How to open:

- **IDEA Keymap (Default)**: `⌘P`, `⇧⌘O`, or **double-tap `Shift`**
- **VS Code Keymap**: `⌘P` (Windows / Linux: `Ctrl+P`)
- Or click the **magnifying glass button** at the top of the left sidebar.

![Open Quickly panel matching filenames, paths, and body text simultaneously](../assets/quick-open.png)

![Typing keywords to instantly filter and switch documents](../assets/quick-open.gif)

Search tips:

- **Default scope**: Searches both **titles / filenames** and **body content** across all folders mounted in your workspace.
- **Title-only filter**: When body matches get noisy, toggle **Titles Only** to narrow results down to filenames and note titles.
- **Respects ignores**: Automatically skips directories matched by `.gitignore` and `files.exclude` (such as `node_modules`, `.git`, and build outputs).
- **Jump to line or heading**: Once a file is open, pair with **Go to Line** and **Go to Symbol** for exact navigation (see below).

![Open Quickly panel in dark appearance with crisp contrast and hierarchy](../assets/quick-open-dark.png)

## Go to Line & Go to Symbol

When reading long documents or addressing review comments, two lightweight popovers help you jump straight to the spot:

| Popover | IDEA Keymap (macOS) | VS Code Keymap (macOS) | Purpose |
| --- | --- | --- | --- |
| **Go to Line** | `⌘L` | `Ctrl+G` | Enter a line number to jump straight to that source line |
| **Go to Symbol** | `⌘F12` | `⇧⌘O` | Fuzzy-filter and jump between headings in the current document |

![Go to Line popover jumping directly to a specific line number](../assets/goto-line.png)

![Go to Symbol popover jumping between headings in a long document](../assets/goto-symbol.png)

## Further Reading

- [Search & Replace](../workspace/search-and-replace.md)
- [Sidebar, File Tree & Outline](./sidebar-and-outline.md)
- [Keyboard Shortcuts](../customization/shortcuts.md)
