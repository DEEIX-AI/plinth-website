## 0.1.7 · 2027-01-02

> **Check your theme before upgrading.** Only V2 themes load in this release. Update Book to 1.0.1. For custom V1 themes, keep the original and convert a copy with `cargo xtask theme migrate old.toml new.toml`.

### Writing and reading

- **Auto Save** now saves immediately by default. To wait until you pause typing, choose a delay of 1, 2, 3, 5 or 10 seconds in Settings. If you turned it off, it stays off.
- **Reopen a workspace** to return to your place in each open note. Plinth also restores expanded folders, sidebar views, and filters for links and tags.
- Hover over the left margin and click a heading to jump to that section. Pin the outline if you need it while reading.
- Press `Tab` at the start of a paragraph or block quote to insert two spaces into the file. Choose full-width or half-width spaces in Settings.
- For a visual indent, set the first line to four characters. This leaves the text and spacing in your Markdown file untouched.

### Sidebars and extensions

- Drag tools to rearrange the right sidebar. Move or hide each extension panel separately.
- Start a theme, style overlay, file icon set or writing template under **Settings → Extensions → … → New Extension Project**. Installation is a separate step.
- Editing a theme in Theme Studio now preserves the styles that controls inherit from one another.
- The default text column is narrower, with wider margins. The same controls now look alike in Settings, sidebars and extension panels.

### Windows and updates

- Show File, Edit and other menus in the custom title bar on Windows and Linux. They fold into one button when space runs out.
- On Windows, switch back to the system title bar and window buttons in **Settings → Appearance**.
- On KDE Plasma, global menu commands now apply to the active Plinth window.
- Stable installations receive only stable updates. The channel picker is gone from Settings. To try Beta, install it from GitHub Releases.
- If the download server is unavailable, Plinth checks GitHub for updates instead.

### Fixes

- Pressing Enter or picking a language for a fenced code block inside a list or quote now preserves indentation and quote markers.
- Sidebar buttons at the bottom now work even when you open just one file.
- Switching or opening notes in the same window now keeps read-only mode active. Turning it off leaves individually locked files protected.
- Compatible older language packs stay listed in Extensions after an upgrade. Only missing translations or messages with mismatched arguments fall back to English.
- Typewriter mode now positions the active line about 45% down the editor, starting with the first line. You can still scroll freely.
- Selection shading now stays visible over highlights and image markup.
- File type switches now work with custom file tree filters even if you have never changed the visibility setting.

## 0.1.6 · 2026-12-31

### Images and export

- **Pasting a large image** now reserves space so the text below moves less. With remote previews on, the local image stays visible after upload until the remote image loads.
- Images pasted or dropped into a note can now upload automatically even if your attachment folder is outside the workspace. Copies in that folder are always kept.
- HTTPS previews on the standard port now work when a proxy resolves names in Fake IP mode.
- Local SVGs now appear in PDF and long PNG exports. **Body Only** correctly hides document properties.
- Exporting HTML or Markdown to another workspace folder now rewrites local links relative to that folder, keeping query parameters and anchors.

### Finding and editing

- Before you confirm **Replace All** in a workspace, you can see which files allow individual undo and which will be written directly to disk.
- When you replace only selected matches, the search stops at the last selected match.
- In tables, `Option + Enter` or `Alt + Enter` no longer splits a row. Use `Shift + Enter` for a line break in a cell. Selections across columns and their text stay intact.
- Converting a paragraph to a list now brings the long indented paragraph that follows into the list item.
- **Clear Formatting** now removes both surrounding markers when you select an entire bold or italic span.
- With **Start New Docs with H1** on, blank Markdown notes in writing workspaces now start with `# `.
- The right outline follows you to the next section. Within a section, it stays where you scroll it.

### Diagrams and math

- Use Mermaid’s `architecture-beta` to group services and draw directional connections between them.
- Put math in Mermaid flowchart labels and style a single edge’s color and width with `linkStyle`.
- More AMS symbols are available. In a LaTeX `array`, use `|` for vertical rules and `\hline` for horizontal ones.

### Extensions and settings

- Filter Extensions by category, then use the arrow keys to browse details. Load the repository README when you need it.
- More Fake IP proxy configurations now work for extension downloads. If an address is blocked, the message explains how to check the proxy or install a ZIP.
- In Appearance, open **Typography and other fonts** for advanced text options or **Manage Local Themes** to edit theme files.
- Opening a dropdown in Settings no longer makes the highlighted item flicker.

### Performance

- Long notes now load layout in batches with less offscreen drawing. Typing or splitting a paragraph reuses the layout of unchanged paragraphs.
- Moving several files together now refreshes the file tree once.
- Starting with the default theme now skips the other themes’ color palettes.

## 0.1.5 · 2026-12-31

> Desktop usage reports are on by default. Daily reports include a random installation ID, app version, system details and a startup time range. They exclude notes, file paths and typed text. To opt out, turn off **Help Improve Plinth** in **Settings → About → Privacy**.

### Browsing notes

- Open **Links** on the right to browse incoming and outgoing links separately. Select a tag to see matching notes and press `Esc` to go back. The file tree and search results on the left stay put.
- Choose Tree, Flat or Outline in the left sidebar. Reopening a workspace restores expanded folders.
- Middle-click a file in the tree to open a new tab. Start a blank note or pick a template from the bottom left.
- Add or edit the current note’s properties in **Properties**. To copy heading text, right-click it in the outline.
- Right-click the toolbar on the right to rearrange tools or add **Local History**.

### Import and export

- Review document and attachment counts and any warnings before importing Word documents, Markdown folders, or Notion or Feishu exports into a new folder.
- Auto-upload keeps local copies by default. Turn off **Keep Local Copy** to delete copies made by pasting or dropping images only after a successful upload. Originals and failed uploads stay on disk.
- HTML exports include a clickable table of contents by default. Expand it above the text on narrow screens.

### Writing and search

- Set each indent to two or four spaces in Markdown lists, code blocks and source mode.
- Insert a plugin’s writing template from the command palette or browse its template panel in the right sidebar.
- Find and Replace start at the word under the cursor. Select text first to search for it literally, even with regular expressions on.
- Hide writing statistics to skip full counts as you type. Show them again to count the current text.

### Appearance and settings

- Preview themes and text sizes on first launch, then create a workspace, open a folder or start with a blank document.
- In **Workspace Appearance**, set the sidebar and main area independently to Flat or Inset. Pick Pill or Joined tabs. Each option can also follow the theme.
- Icon themes can change files and buttons alike. Turning off **Show File Icons** leaves toolbar icons visible.
- Settings now loads the workspace list on demand to reduce typing and scrolling delays with many workspaces.
- On macOS, choose native menus or menus styled by the current theme.
- Image edges look smoother at preview zoom levels between 1× and 2×.

### Fixes

- In a single document, hovering at the top right to reveal the terminal button no longer shifts the More button.
- The cursor now stays aligned as you type, move or undo in live preview. You can also place it in empty paragraphs inside list items.
- If a web page’s HTML omits the end of your selection, Plinth pastes the complete plain text. Pasting into inline code no longer adds formatting marks.
- Copying a long search result keeps the entire line and its indentation. If the result is stale, Plinth asks you to search again without changing the clipboard.
- Mermaid flowcharts keep connections across line breaks around arrows and within labels. Text positioning is more accurate when zooming.
- Clicking an inline formula now places the cursor where you click. Backspacing before the closing delimiter preserves block math written on the opening line.
- Fixed a Windows paste failure with some transparent screenshots. Use `Ctrl + T` to insert a table on Windows and Linux.

### Updating older versions

- From stable versions 0.0.6 through 0.0.11, update to 0.1.4, restart and check again. Use the in-app updater with the Windows installer or Linux AppImage. On Mac, follow the prompt to replace the app manually once.

## 0.1.4 · 2026-12-30

### Windows

- If Windows reported a missing `VCRUNTIME140.dll` at launch, Plinth now opens without a separate Visual C++ runtime installation.
