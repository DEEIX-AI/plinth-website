# Keyboard Shortcuts

Whether you live in JetBrains IDEs or VS Code, Plinth lets you switch straight to the muscle memory you already have—or re-record any individual action.

![Keyboard Shortcuts settings for switching default keymaps and searching, recording, or resetting individual bindings](../assets/settings-keys.png)

## Two Built-In Keymap Presets

Switch presets anytime in **Settings → Shortcuts** (individual customizations are stored in `keyboard.shortcuts` inside `config.json`):

- **IntelliJ IDEA (`idea`, default)**: Ideal if you are used to JetBrains IDEs and double-pressing `Shift` to search everywhere.
- **VS Code (`vscode`)**: Familiar defaults such as `⇧⌘P` for the Command Palette and `⌘B` to toggle the sidebar.

## Common Shortcuts Reference

The table below uses macOS notation (on Windows / Linux, `⌘` generally maps to `Ctrl` and `⌥` to `Alt`):

| Action | IDEA Preset | VS Code Preset |
| --- | --- | --- |
| Open Settings | `⌘,` | `⌘,` |
| Command Palette | `⇧⌘A` | `⇧⌘P` / `F1` |
| Open Quickly & full-text search | `⌘P` / `⇧⌘O` / Double `Shift` | `⌘P` |
| New note | `⌘N` (Win/Linux `Alt+Insert`) | `⌘N` (Win/Linux `Ctrl+N`) |
| Open folder | `⌘O` | `⌘O` |
| Save current file | `⌘S` | `⌘S` |
| Close current tab | `⌘W` | `⌘W` |
| Find in document | `⌘F` | `⌘F` |
| Find across workspace | `⇧⌘F` | `⇧⌘F` |
| Replace across workspace | `⇧⌘R` | `⇧⌘H` |
| Go to line | `⌘L` | `Ctrl+G` |
| Go to symbol in file (headings) | `⌘F12` | `⇧⌘O` |
| Toggle sidebar | `⇧⌘F12` | `⌘B` |
| Focus File Tree / Outline | `⌘1` / `⌘7` | `⇧⌘E` / Command Palette |
| Toggle Source Mode | `⌘/` | Bind as needed in Settings |
| Bold / Italic / Insert link | `⌘B` / `⌘I` / `⌘K` | `⌘B` / `⌘I` / `⌘K` |
| Headings 1–6 (inside editor) | `⌘1` – `⌘6` | `⌘1` – `⌘6` or customize |
| Copy as Markdown | `⌥⇧⌘C` | `⌥⇧⌘C` |
| Paste as plain text | `⇧⌘V` | `⇧⌘V` |
| Focus Mode / Typewriter Mode | `F8` / `F9` | `F8` / `F9` |

## Recording, Conflict Detection & Resetting

1. Type an action name in the search box at the top of **Settings → Shortcuts** (fuzzy search supports both English and Chinese).
2. Click the shortcut badge on the right side of the row to start recording, then press your preferred key combination.
3. If the new binding conflicts with another action, Plinth warns you immediately so you can resolve or replace it.
4. Click the reset button on any row to restore the active preset's default binding.

All custom overrides are saved in the `keyboard.shortcuts` array of `config.json`, so upgrading Plinth never overwrites your personal keybindings.

## Further Reading

- [Command Palette & Open Quickly](../interface/command-palette.md)
- [Settings & Config Files](./settings-and-config.md)
- [Copy & Paste](../guides/copy-and-paste.md)
