# Settings & Config Files

Every preference you change in the UI is stored in a clean, plain-text JSON file. You can inspect or edit it directly to back up your setup, sync writing environments across devices, or pin attachment rules for a team workspace.

![General settings showing language, default app association, startup recovery, and network proxy options](../assets/settings-general.png)

## All 13 Settings Pages

Click the **`⚙ Settings`** button at the bottom of the left sidebar, or press `⌘,` (Windows / Linux: `Ctrl+,`), to open the standalone Settings window. The left sidebar uses a collapsible tree with direct section anchors, paired with search and searchable popup pickers:

- **General**: Display language (built-in Simplified Chinese / English, plus quick download/update for 12 official language packs right inside the picker when extensions are enabled), automatic update checks, default Markdown handler, `plinth` CLI launcher, and network proxy.
- **Appearance**: Light / Dark / Auto appearance, searchable built-in and custom theme selectors, icon style and file icon themes, recommended fonts with separate Latin/CJK overrides, typography tick sliders, colorways, and Theme Studio.
- **Layout**: Title bar style, status bar visibility, sidebar vibrancy (macOS, off by default), and animation toggles (detailed motion controls live in a subpage).
- **Editing & Writing**: Auto-pairing, CJK typography helpers, smart punctuation, English spellcheck, cursor behavior, and scrolling preferences.
- **Markdown**: Default Live Preview / Source Mode, preserving single line breaks, code blocks, math, Mermaid diagrams, and the floating selection toolbar.
- **Files & Saving**: Auto Save, Save on Switch, hot exit, close confirmation, conflict handling, and startup recovery.
- **Workspace**: `files.exclude` patterns, file tree interaction preferences, and registered folder management.
- **Images & Attachments**: Default attachment folder, naming templates, and remote image loading policy.
- **Export**: PDF page size, inlined HTML assets, and Markdown Front Matter retention.
- **Shortcuts**: `idea` / `vscode` preset switching and per-action shortcut recording.
- **Extensions**: Master toggle, online catalog discovery, manual local package installation, and enable/disable controls.
- **Terminal**: Default shell, panel position, font, size, and terminal behavior.
- **About**: Version number, changelog, and product links.

![Editing & Writing settings grouping auto-pairing, CJK typography, smart punctuation, and spellcheck options](../assets/settings-editor.png)

## User Config File Path

Run `plinth config path` to locate your user settings. For built-in workspaces, logs and drafts, see the [application data directories](../workspace/data-and-backups.md).

| Operating System | Default Location |
| --- | --- |
| **macOS** | `~/Library/Application Support/Plinth/config.json` |
| **Windows (Installer)** | `%APPDATA%\Plinth\config.json` |
| **Windows (Portable)** | `<exe_dir>\data\config\config.json` or, on older installations, `<exe_dir>\data\config.json` |
| **Linux (XDG)** | `$XDG_CONFIG_HOME/plinth/config.json` (defaults to `~/.config/plinth/config.json`) |

## Workspace-Level Overrides (`.plinth/config.json`)

Create `.plinth/config.json` at the root of a notes folder to override attachment paths, exclusion rules, or formatting preferences for that workspace only (takes precedence over global user settings). Config files also accept a top-level `$schema` field for editor autocomplete and validation:

```json
{
  "markdown": {
    "imageFolder": "./assets",
    "imageName": "${filename}-${date}"
  },
  "files": {
    "exclude": [".git", ".DS_Store", "node_modules"]
  }
}
```

## Common Config Keys Reference

The keys, enum values, and defaults below are verified against `crates/plinth-config/src/config/json_schema/specs.rs` (only active, commonly used keys are listed; deprecated compatibility keys are omitted).

### Top Level (Language & Theme)

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `$schema` | string | none | Optional JSON Schema URL for editor validation |
| `language` | `"auto"` \| `"en-US"` \| `"zh-CN"` | `"auto"` | UI display language (accepts the matching BCP 47 tag once a language pack extension is enabled) |
| `theme` | `"auto"` \| `"light"` \| `"dark"` | `"auto"` | Appearance mode |
| `lightTheme` / `darkTheme` | string | `"paper"` / `"ember"` | Theme ID used for light / dark appearance |
| `themeColors` | object map | none | Custom color overrides stored per theme ID and appearance role |
| `themeColorways` / `themeRhythms` | object map | none | Selected colorway and reading rhythm stored per theme ID |
| `themeOptions` | object map | none | Per-theme `[[option_groups]]` style overrides stored by theme ID |

### `editor.*` (Editing, Startup & Auto Save)

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `editor.font` / `editor.latinFont` / `editor.cjkFont` / `editor.size` | string / number `8–32` | system default | Monospace font family (with optional Latin/CJK overrides) and size for Source Mode |
| `editor.tabWidth` | integer `1–16` | `4` | Display width of a tab in spaces |
| `editor.autoSave` | `"afterDelay"` or `"off"` | `"afterDelay"` | Save the original file after typing stops. |
| `editor.autoSaveDelay` | 10–600000 ms | `10` | Immediately uses a 10 ms delay. Actual write time depends on the device. |
| `editor.saveOnSwitch` | Boolean | `false` | Set Save on Switch to `true` to save the current file before switching files, independently of the timer. |
| `editor.hotExit` | boolean | `true` | Preserve unsaved buffers on quit and restore them on next launch |
| `editor.confirmClose` | boolean | `false` | Ask for confirmation before closing a window or quitting |
| `editor.startupBehavior` | startup policy enum | restore folders and files | Show start page, restore folders only, or restore folders and files on launch |
| `editor.externalFileOpen` | `"standalone"` \| `"new-tab"` \| `"new-window"` | `"standalone"` | How externally opened single files are displayed |
| `editor.dropFolder` | `"ask"` \| `"add"` \| `"open"` | `"ask"` | Action when dropping a folder onto the window |
| `editor.stickyScroll` / `wordWrap` / `minimap` | boolean | `true` / `false` / `false` | Sticky scroll, soft word wrap, and minimap toggles |
| `editor.outline` / `lineNumbers` / `statusBar` | boolean | `true` | Outline panel, Source Mode line numbers, and status bar toggles |
| `editor.renderWhitespace` | `"none"` \| `"selection"` \| `"trailing"` \| `"all"` | `"selection"` | Whitespace rendering policy |
| `editor.diffInline` | boolean | `false` | Render diffs in a single-column inline view |
| `editor.restoreWindow` | boolean | `true` | Restore window size and position on launch |

In older configurations, `editor.autoSave` set to `"onFocusChange"` or `true` disables the timer. If `editor.saveOnSwitch` is also absent, Plinth saves when you switch files or the editor or window loses focus. Setting `editor.saveOnSwitch` explicitly controls saving on switch and disables the legacy focus trigger. The old value `false` means `"off"`.

### `ui.*`, `statusBar.*` & `tree.*` (Interface, Status Bar & File Tree)

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `ui.font` / `ui.latinFont` / `ui.cjkFont` / `ui.size` / `ui.zoom` | string / `8–24` / `70–200` | system / `100` | UI font family (with optional Latin/CJK overrides), size, and window zoom percentage |
| `ui.layoutPreset` | `"minimal"` \| `"document"` \| `"workbench"` | `"document"` | Interface layout preset |
| `ui.tabBarMode` / `ui.tabStyle` | `"multi-only"`\|`"always"` / `"joined"`\|`"pill"` | `"multi-only"` / `"joined"` | Tab bar visibility and visual style |
| `ui.sidebarVibrancy` / `ui.sidebarTransparency` | boolean / `20–100` | `false` / Light `80`, Dark `60` | macOS sidebar vibrancy effect and 5-stop transparency (20/40/60/80/100%) |
| `ui.sidebarDensity` / `ui.outlineSide` | `"compact"`\|`"comfortable"` / `"left"`\|`"right"` | `"comfortable"` / `"left"` | Sidebar spacing density and Outline dock side |
| `ui.fileIcons` / `ui.fileIconTheme` | `"plinth"`\|`"system"` / string | default / none | File icon mode and active icon theme (`plugin:theme`) |
| `ui.hideMarkdownExtension` | boolean | `true` | Hide `.md` / `.markdown` extensions in the writing sidebar |
| `ui.accentColor` | `#RRGGBB` | none | Custom UI accent color override |
| `ui.animations` | boolean | `true` | Master toggle for UI transitions (follows OS preference when unset) |
| `ui.wordCountUnit` | `"words"` \| `"characters"` \| `"characters-with-spaces"` | `"words"` | Unit used for word/character counts |
| `statusBar.mode` | `"hidden"` \| `"bar"` \| `"floating"` | `"hidden"` | Status bar mode (supports `autoFade`) |
| `tree.confirmDragAndDrop` / `compactFolders` / `previewOnClick` | boolean | `true` / `true` / `false` | Confirm drag-and-drop moves, compact single-child folders, and single-click preview tabs |

### `files.*` (Filtering, Naming & Link Updates)

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `files.exclude` | string array | `[]` | Glob patterns excluded from the file tree and search |
| `files.visibility` / `files.showHidden` | `"all"`\|`"supported"`\|`"custom"` / boolean | `"custom"` / `false` | File tree visibility scope and hidden file toggle |
| `files.eol` / `files.insertFinalNewline` | `"lf"`\|`"crlf"` / boolean | `"lf"` / `false` | Default line ending and trailing newline on save |
| `files.confirmDelete` / `files.trashDestination` | boolean / `"system-trash"`\|`"workspace-trash"`\|`"permanent"` | `true` / `"system-trash"` | Delete confirmation and trash destination |
| `files.defaultExtension` / `files.defaultFileName` | `"md"`\|`"markdown"`\|`"txt"` / `"untitled"`\|`"heading"` | `"md"` / `"untitled"` | Default extension and suggested filename for new notes |
| `files.sortOrder` | `"name-asc"`\|`"name-desc"`\|`"modified-desc"`\|`"created-desc"` | `"name-asc"` | File tree sort order |
| `files.autoUpdateLinks` | `"always"` \| `"ask"` \| `"never"` | `"always"` | Update WikiLinks and relative links on move/rename |

### `markdown.*` (Typography, Dialect Flags, CJK & Attachments)

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `markdown.bodyFont` / `headingFont` / `latinFont` / `cjkFont` | string | none | Body, heading, and separate Latin/CJK font families |
| `markdown.customFontSize` / `fontSize` | boolean / `12–28` | `false` / `16` | Custom body font size |
| `markdown.lineHeight` / `paragraphSpacing` / `letterSpacing` | `1.0–2.8` / `0.0–3.0` / `-0.05–0.20` | theme default | Line height, paragraph spacing (em), and letter spacing (em) |
| `markdown.contentWidth` / `textWidth` | `400–2400` / `"narrow"`\|`"standard"`\|`"wide"`\|`"full"` | theme default / `"standard"` | Maximum prose width and preset tier |
| `markdown.firstLineIndent` | integer `0–8` | `0` | First-line paragraph indent in characters (`0` disables) |
| `markdown.preserveLineBreaks` / `strictMode` | boolean | `true` / `false` | Preserve single line breaks / strict CommonMark mode |
| `markdown.frontMatterView` | `"properties"` \| `"source"` \| `"hidden"` | `"properties"` | YAML Front Matter display style |
| `markdown.focusMode` / `typewriterMode` | `"off"`\|`"sentence"`\|`"paragraph"` / boolean | `"off"` / `false` | Focus Mode and Typewriter Mode |
| `markdown.autoSpaceCjk` / `autoPairCjk` / `cornerQuotes` / `cjkShortcuts` | boolean | `false` / `true` / `false` / `true` | CJK typography helper suite |
| `markdown.smartQuotes` / `smartDashes` / `textReplacements` | boolean | `false` | Smart curly quotes, dashes, and text replacements |
| `markdown.highlight` / `superSub` / `wikiLinks` / `footnotes` / `callouts` / `comments` | boolean | `true` | Individual extended syntax toggles |
| `markdown.mathEnabled` / `mathSingleDollar` / `mathLatexDelimiters` / `mermaidEnabled` | boolean | `true` | Math delimiter and Mermaid diagram toggles |
| `markdown.remoteImages` / `localizeRemoteImages` | boolean | `false` / `false` | Load remote images and save remote images locally on paste |
| `markdown.imageFolder` / `imageName` | string | New profiles use `assets/` beside the note and the name `image` | Image destination and filename template |
| `markdown.imageInsertAction` / `imagePathStyle` | `"copy-external"`\|`"copy-always"`\|`"keep-path"` / `"relative"`\|`"dot-slash"`\|`"absolute"` | `"copy-external"` / `"relative"` | Image copy behavior and inserted link path style |
| `markdown.selectionToolbar` / `autoPair` / `tabEscape` | boolean | `true` | Floating selection toolbar, auto-pairing, and Tab escape |
| `markdown.typoraHeadingShortcuts` | boolean | `false` | Typora-style `⌘/Ctrl+1..6` heading shortcuts |

### `export.*`, `sync.*`, `update.*`, `network.*`, `terminal.*` & `experimental.*`

| Key | Type / Values | Default | Description |
| --- | --- | --- | --- |
| `export.pdfPageSize` | `"a4"` \| `"letter"` \| `"a5"` | `"a4"` | PDF paper size |
| `export.htmlInlineAssets` / `pdfIncludeOutline` / `pdfHeaderFooter` | boolean | `true` | Inline HTML assets, PDF bookmarks, and header/footer |
| `export.imageScale` | `"1x"` \| `"2x"` \| `"3x"` | `"2x"` | Scale factor for long PNG exports |
| `export.markdownWikilinksToRelative` / `markdownFrontMatter` | boolean / `"keep"`\|`"strip"` | `true` / `"keep"` | Convert WikiLinks to relative links and keep/strip Front Matter when exporting Markdown |
| `sync.conflictPolicy` | `"auto-merge"` \| `"always-ask"` | `"auto-merge"` | Policy for resolving external file modifications |
| `update.autoCheck` | boolean | `true` | Check for updates automatically. |
| `network.systemProxy` / `network.proxy` | boolean / string | `true` / none | Follow system proxy or set a manual HTTP/SOCKS proxy |
| `terminal.enabled` / `position` / `scrollback` | boolean / `"bottom"`\|`"right"` / `0–1000000` | `false` / `"bottom"` / `10000` | Built-in Terminal toggle, dock side, and scrollback lines |
| `format.onSave` / `format.fixOnSave` / `format.commands` | boolean / boolean / object map | `false` / `false` / none | Format/fix on save and custom command mappings |
| `keyboard.shortcuts` | command → key array map | none | Custom shortcut overrides (empty array unbinds) |
| `experimental.extensions` | boolean | `true` | [Extension switch](./extensions.md) for themes, style overlays, file icons and language packs. Also controls writing templates and panels. |

## Further Reading

- [Notes, settings and backups](../workspace/data-and-backups.md)
- [Themes & Typography](./themes-and-typography.md)
- [Keyboard Shortcuts](./shortcuts.md)
- [Extensions & Language Packs](./extensions.md)

## Writing and navigation in 0.1.7

Press Tab at the start of a paragraph or block quote to insert two spaces. Search Settings for **Paragraph Tab Indent** to choose full-width or half-width spaces. Hover over the left page margin to browse headings, jump to a section or pin the outline.
