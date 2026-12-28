# Focus & Typewriter Modes

When writing long-form prose, distractions on screen break flow far more often than missing features. Plinth includes two lightweight toggles—**Focus Mode** and **Typewriter Mode**—that you can use on their own or together.

![Focus Mode keeps only the active paragraph at full contrast while gently dimming surrounding paragraphs](../assets/focus-mode.gif)

## Focus Mode

- **Shortcut**: `F8` (macOS, Windows, and Linux; also available by searching **Focus Mode** in the Command Palette).
- **Config key**: `markdown.focusMode` (boolean).
- **Behavior**: Gently dims every paragraph outside the one containing your cursor so your eyes stay anchored to what you are revising. As you move the cursor with arrow keys or the mouse, the highlighted paragraph transitions smoothly.

![Focus Mode reduces surrounding context noise during proofreading and deep writing](../assets/md-focus.png)

## Typewriter Mode

- **Shortcut**: `F9` (also available by searching **Typewriter Mode** in the Command Palette).
- **Config key**: `markdown.typewriterMode` (boolean).
- **Behavior**: Automatically scrolls the editor as you type or move up and down so the active line stays vertically centered at a comfortable reading height—no more craning toward the bottom edge of the screen near the end of a long draft.

> [!TIP]
> In **Settings → Editing & Writing**, hover over option labels such as **Typewriter Mode** to see a live visual preview.

## Pairing with a Minimal Layout

Combine these steps for a calm, paper-like writing space:

1. Press `⇧⌘F12` (IDEA keymap) or `⌘B` (VS Code keymap) to collapse the left sidebar.
2. Press `F8` for Focus Mode and `F9` for Typewriter Mode.
3. Open **Settings → Appearance**, pick a comfortable paper theme (such as `Type`, `Cloud`, or the dark `Default` theme), and tune the reading column width for comfortable scanning.
4. Press `⌘P`—or hover near the left edge to reveal the floating outline—whenever you need to jump around without sacrificing screen space.

## Further Reading

- [Live Preview & Source Mode](./live-preview.md)
- [Themes & Typography](../customization/themes-and-typography.md)
- [Status Bar & Word Count](../interface/status-bar.md)
