# Extensions & Language Packs

Plinth 0.1.3 for desktop supports themes, style overlays, file icons and UI language packs. Style overlays appear under Themes. The preview below covers writing templates planned for 0.1.4.

Plinth desktop loads **declarative resource extensions** by default—they contain no executable code and cannot run local programs. Any extension picked from the catalog still requires your explicit confirmation to install.

![Extensions settings for toggling installed extensions, manually installing local packages, and browsing the online catalog](../assets/settings-extensions.png)

## Browsing the Catalog

1. Open **Settings → Extensions** (enabled by default; you can also jump straight from **Settings → General → Display Language** or **Settings → Appearance**).
2. Switch between **Installed**, **Discover**, and **Updates**. In 0.1.3, filter by **Themes**, **Icons**, or **Language Packs**. Results depend on the published catalog.
3. Clicking an entry only opens its **preview details** (name, version, description, color preview, and source)—it **does not download or install anything automatically**.
4. Confirm you trust the extension, click install, then use quick actions (**Use Theme** / **Use Icons**) or **Edit plugin.json / Edit Style File** from the item menu.

## Adding the 12 Official UI Language Packs

Plinth ships with **Simplified Chinese** and **English** built in. The online catalog offers 12 additional official Fluent language packs:

- Traditional Chinese (`zh-TW`), Japanese (`ja-JP`), Korean (`ko-KR`)
- German (`de-DE`), French (`fr-FR`), Spanish (`es-ES`), Portuguese (`pt-BR`)
- Italian (`it-IT`), Dutch (`nl-NL`), Polish (`pl-PL`), Swedish (`sv-SE`), Hindi (`hi-IN`)

To install and switch:

1. Go to **Settings → General → Display Language** and open the searchable language picker. Official catalog packs that are not installed or have updates show a download icon on the right—selecting one installs or updates and switches automatically.
2. If you manually choose another language before installation finishes, Plinth honors your latest choice and will not overwrite it.
3. On macOS, the native top menu bar and Dock menu refresh immediately when you switch languages.

> [!NOTE]
> Confirmation dialogs for destructive or security-sensitive actions (such as permanent deletion, restoring backups, and installing or removing extensions) are always rendered using Plinth's built-in host strings. External language packs cannot override these prompts.

## Manually Installing Local Packages

If you downloaded a community ZIP archive or are testing an extension you built locally:

1. Open **Settings → Extensions** and click **Install Manually…**.
2. Choose a local `.zip` archive or an unpacked extension folder (its root must contain `plugin.json`).
3. Review the source and manifest details and confirm installation.

> [!TIP]
> Standalone theme folders containing only `theme.toml` can be imported directly from **Settings → Appearance** without wrapping them in a `plugin.json`.

## Updating, Disabling & Uninstalling

- **Check for updates**: When a newer version appears in the catalog, an **Update** button appears next to the extension. Confirming performs an atomic replacement and preserves a disabled extension's off state.
- **Disable an extension**: Turning off the toggle immediately deactivates its themes, style overlays, icons, or language pack, and falls back to Plinth's built-in defaults.
- **Uninstall safely**: Removing an extension keeps a local backup and never modifies or deletes any of your `.md` notes.

## Writing templates and the right sidebar (0.1.4 preview)

> [!NOTE]
> Plinth 0.1.4 has not shipped. Version 0.1.3 has no Templates category and still reads the official catalog from [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions). Development builds use [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) for official and community listings. The first refresh after switching catalogs requires a connection.

Templates insert reusable Markdown into a note. For example, the optional **Markdown Callouts** package adds shortcuts for Note, Tip, Important, Warning and Caution blocks. Plinth already renders callouts. You can type this directly without installing anything.

```markdown
> [!TIP]
> Preview the layout before saving.
```

To try the shortcuts in a compatible desktop development build, install and enable the package.

1. Open a local Markdown note and place the caret on an empty line. **Insertion replaces selected text**, so clear the selection to keep it.
2. Press **F1** and search for **Insert Tip callout**, or choose **Open Callouts** and click **Insert Tip callout** in the right sidebar. The extension inserts the markers. Type your message on the second line.
3. You can undo the insertion. Disabling or removing the extension removes its commands and panel. The Markdown stays in your note.

Some extensions only provide commands. If there is no panel, search for the template name with **F1**. If insertion is unavailable, check that the note is editable, finish any input composition, and use a single caret or a selection within one cell. Reopen the palette after switching notes or changing the selection.

[Build a writing template](../developers/contributes/templates.md)

## Further Reading

- [Extensions Overview (Developers)](../developers/overview.md)
- [Language Packs](../developers/contributes/language-packs.md)
- [Themes & Typography](./themes-and-typography.md)
