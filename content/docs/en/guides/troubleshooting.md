# Troubleshooting

Keep any files and drafts you still have. Before reinstalling or resetting settings, check the guide for your situation.

- [Recover discarded drafts, overwritten text or conflicting edits](../workspace/autosave-and-conflicts.md)
- [Locate a built-in workspace or logs](../workspace/data-and-backups.md)
- [Check where images are stored](../writing/images.md)
- [Check the active keyboard shortcuts](../customization/shortcuts.md)

## Installation & Updates

### macOS Blocks First Launch ("Unidentified Developer" or "App Is Damaged")

Because Plinth is open source and not yet Apple-notarized, macOS blocks unnotarized apps by default. Make sure `Plinth.app` is in **Applications** first, then follow the matching option:

- **"Not Opened" / cannot verify developer**: Click **Done**, open **System Settings → Privacy & Security → Security**, click **Open Anyway** next to Plinth, and confirm with Touch ID or your password (first launch only; macOS 15 removed the right-click → Open bypass).
- **"App is damaged and can’t be opened" or no Open Anyway button**: Run `xattr -dr com.apple.quarantine /Applications/Plinth.app` in **Terminal** (no `sudo` required) to clear the download quarantine flag, then relaunch.

See [Installation & Updates](../getting-started/install.md#macos) for the full walkthrough and checksum verification steps.

### macOS Shows a Signature Error or Fails to Open After Upgrading

If upgrading from an older beta triggers a signature verification error:

1. Save all open notes and quit Plinth completely.
2. Download the `.dmg` matching your CPU architecture from the [Downloads page](https://plinthwrite.com/downloads) or [GitHub Releases](https://github.com/DEEIX-AI/plinth/releases).
3. Verify the checksum against `SHA256SUMS` on the same page, then drag Plinth into **Applications** to replace the existing copy.

### Linux Fails to Launch or Reports a `glibc` Mismatch

Current Linux builds target `glibc 2.28+` (Ubuntu 20.04, Debian 10, RHEL 8, and newer). On older distributions, upgrade your OS or build from source in a newer environment. If an `.AppImage` does not launch, make sure it is executable (`chmod +x`).

### Prompts After Switching Between Stable and Beta Channels

Switching update channels automatically clears any pending installer downloaded for the previous channel. When moving back across versions, follow the on-screen prompt to download and install the package for your selected channel.

## Editor & Terminal

### Built-In Terminal Fails to Start

The built-in Terminal depends on the `plinth-pty` helper binary shipped with the installer:

- **Desktop installer users**: Upgrade to the latest release and install over the existing app.
- **Source build users**: Make sure to compile `plinth-pty` alongside `plinth`: `cargo build --locked -p plinth -p plinth-pty`.

### CJK Input Method Composition or Punctuation Shortcut Issues

- Update to the latest version of Plinth (which includes fixes for punctuation shortcuts during IME composition, cursor zoom offsets, and CJK punctuation wrapping immediately after inline code).
- If you find a reproducible keystroke issue, open an issue with your OS version, input method name, keymap preset, and exact key sequence.

## Extensions & Language Packs

### Manual Extension Install Is Rejected

Version 0.1.3 accepts themes, style overlays, icons and standalone language packs. Packages with `templates` or `panels` require a desktop build with [0.1.4 preview support](../customization/extensions.md).

- Any package declaring unsupported contributions or non-empty `permissions` is **rejected in full**.
- Confirm the package root contains a valid `plugin.json` manifest (strict JSON is required for catalog packages) and a valid extension ID.

### Language Pack Reports an Argument Mismatch

An error such as `settings-updates-ready expected {"version"}, got {"platform", "version"}` means the language pack targets a different message schema than your current Plinth build:

- Update the language pack to the latest version in **Settings → Extensions**; or
- Temporarily switch back to built-in Simplified Chinese or English until the pack is updated.

## 4-Step Minimal Isolation Checklist

When an issue is not immediately obvious, use these four steps to reproduce it in a clean sandbox without touching your daily config or notes:

1. **Disable extensions and custom themes**: Temporarily turn off third-party language packs, icon themes, and theme extensions in **Settings → Extensions**, and switch back to a built-in default theme in **Settings → Appearance** to see if the issue disappears.
2. **Launch a clean isolated instance with `PLINTH_DATA_ROOT`**:
   - macOS / Linux:
     ```sh
     PLINTH_DATA_ROOT=/tmp/plinth-sandbox plinth --new-instance
     ```
   - Windows (PowerShell):
     ```powershell
     $env:PLINTH_DATA_ROOT="$env:TEMP\plinth-sandbox"; plinth --new-instance
     ```
   If the clean instance works normally, the cause is likely in your local `config.json` or extension state.
3. **Collect the latest log file**: Check the log directory listed in [Notes, settings and backups](../workspace/data-and-backups.md) (macOS: `~/Library/Logs/Plinth/`, Windows: `%LOCALAPPDATA%\Plinth\Logs\`, Linux: `~/.local/state/plinth/logs/`).
4. **File a minimal reproduction issue**: Gather a small non-sensitive `.md` sample, your OS and architecture, your Plinth version (**Settings → About**), active keymap preset, and redacted logs, then open an issue on [GitHub Issues](https://github.com/DEEIX-AI/plinth/issues).

## Backing Up & Resetting Config

All personal preferences live in a single `config.json` file (run `plinth config path` for the exact path). When troubleshooting odd behavior:

1. Make a backup copy of `config.json`.
2. Remove the suspected field—or rename `config.json` so Plinth regenerates defaults.
3. Restart Plinth to verify whether the issue is resolved.

## Pre-Issue Privacy Checklist

Before posting logs, configs, or screenshots to [GitHub Issues](https://github.com/DEEIX-AI/plinth/issues) or [Discord](https://discord.gg/NMf4zrCscg), remove or redact:

- Personal absolute paths, usernames, email addresses, and internal hostnames
- API keys, access tokens, cookies, and passwords
- Unrelated private note content, images, or customer data

## Further Reading

- [Notes, settings and backups](../workspace/data-and-backups.md)
- [Installation & Updates](../getting-started/install.md)
- [Settings & Config Files](../customization/settings-and-config.md)
- [Contributing & Building](../developers/contributing.md)
