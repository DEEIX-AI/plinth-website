# Extensions & Language Packs

Extensions let you add community-built **color themes**, **style overlays**, **file icon themes**, and **12 official UI language packs** to Plinth.

Plinth desktop loads **declarative resource extensions** by default—they contain no executable code and cannot run local programs. Any extension picked from the catalog still requires your explicit confirmation to install.

![Extensions settings for toggling installed extensions, manually installing local packages, and browsing the online catalog](../assets/settings-extensions.png)

## Browsing the Catalog

1. Open **Settings → Extensions** (enabled by default; you can also jump straight from **Settings → General → Display Language** or **Settings → Appearance**).
2. Switch between the **Installed**, **Discover**, and **Updates** tabs and filter by category (**Themes**, **Icons**, **Language Packs**) to browse the online catalog from [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions).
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

## Further Reading

- [Extensions Overview (Developers)](../developers/overview.md)
- [Language Packs](../developers/contributes/language-packs.md)
- [Themes & Typography](./themes-and-typography.md)
