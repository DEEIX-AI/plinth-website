# Installation & Updates

Plinth ships native desktop installers for **macOS**, **Windows**, and **Linux**, compiled in Rust with a built-in offline rendering pipeline. All three platforms share the exact same plain-text Markdown format and configuration structure, so your note folders move cleanly across operating systems.

## System Requirements & Packages

Download official installers for your platform from the [Plinth Downloads page](https://plinthwrite.com/downloads) or [GitHub Releases](https://github.com/DEEIX-AI/plinth/releases):

| Platform | Architecture & Minimum OS | Package Format |
| --- | --- | --- |
| **macOS** | macOS 11 Big Sur or later (Apple Silicon `aarch64` / Intel `x86_64`) | `.dmg` disk image |
| **Windows** | Windows 10 1809 or later (`x86_64` / `ARM64`) | Setup `.exe`, `.msi`, portable `.zip`, Scoop |
| **Linux** | `x86_64` / `ARM64`, `glibc 2.28+` (Ubuntu 20.04+, Debian 10+, RHEL 8+ and newer; X11 and Wayland) | `.AppImage`, `.deb`, `.rpm`, Arch package |

> [!NOTE]
> Every official release includes a `SHA256SUMS` file so you can verify installer integrity after downloading.

## Platform Installation Steps

### macOS

1. Choose the `.dmg` matching your chip: `aarch64` / Apple Silicon for M1–M4 Macs, or `x86_64` for Intel Macs.
2. Open the `.dmg`, drag `Plinth.app` into **Applications**, and launch it from Launchpad or Spotlight.
3. **Set as default Markdown editor**: Go to **Settings → General** and assign Plinth as the default handler for `.md` / `.markdown` files.
4. **Install the CLI launcher**: From the same settings page, install the `plinth` command so you can run `plinth .` or `plinth note.md` from your terminal (see [Command Line & URIs](../guides/command-line.md)).
5. In Finder, select a Markdown file and press Space to preview it. If you have multiple preview extensions, manage them in **Settings → General → Finder Quick Look**.

#### First Launch Blocked on macOS ("Unidentified Developer" or "Damaged")

> [!NOTE]
> Plinth is open source and not yet Apple-notarized, so macOS blocks unnotarized apps by default. Official installers are built publicly from source via GitHub Actions and can be verified with `SHA256SUMS` from the same release.

**Make sure `Plinth.app` has been dragged into Applications first** (do not launch it directly inside the `.dmg` disk image, which triggers read-only App Translocation and prevents clearing the flag).

**Option 1 (Recommended, macOS 15 Sequoia and later)**

1. Launch Plinth from **Applications**. When macOS displays a security alert, click **Done** or **OK**.
2. Open **System Settings → Privacy & Security**, then scroll down to the **Security** section.
3. Find the notice for Plinth, click **Open Anyway**, and confirm with your login password or Touch ID (required only on first launch).

> Starting with macOS 15 Sequoia, right-click → **Open** no longer bypasses Gatekeeper; use **System Settings → Privacy & Security** instead.

![Allowing Plinth via System Settings → Privacy & Security → Open Anyway on macOS](../assets/macos-open-anyway-en.svg)

**Option 2 (If macOS says “Plinth is damaged and can’t be opened”, or no Open Anyway button appears)**

Press `⌘ + Space` to open **Terminal**, paste the following command, and press Return (clears the download quarantine attribute; no `sudo` password needed):

```sh
xattr -dr com.apple.quarantine /Applications/Plinth.app
```

Then launch Plinth from **Applications**.

### Windows

- **Setup `.exe` / `.msi` (recommended)**: Run the installer wizard to automatically associate `.md` / `.markdown` file icons, context-menu actions, and the `plinth-pty` helper required by the built-in terminal.
- **Scoop**: If you manage desktop apps with Scoop:

```powershell
scoop bucket add plinth https://github.com/DEEIX-AI/plinth
scoop install plinth/plinth
```

Run `scoop update plinth` whenever you want to upgrade.

- **Portable `.zip`**: Extract to any writable folder and run `plinth.exe`. Portable mode stores all config, themes, extensions, and workspace state inside a `data\` folder next to `plinth.exe`. If that folder has not been initialized yet and an existing system config is found, first launch will offer or perform migration automatically.

### Linux

- **Debian / Ubuntu**:

```sh
sudo apt install ./Plinth-*.deb
```

- **Fedora / RHEL**:

```sh
sudo dnf install ./Plinth-*.rpm
```

- **Arch Linux**: Download the standalone package and install it with `pacman -U`.
- **Universal `.AppImage`**: Make it executable and launch directly (no root privileges needed):

```sh
chmod +x Plinth*.AppImage
./Plinth*.AppImage
```

## Verifying Download Integrity

After downloading `SHA256SUMS` from the same GitHub Releases page, verify the checksum in your terminal:

```sh
# macOS / Linux
shasum -a 256 -c SHA256SUMS --ignore-missing

# Windows PowerShell
Get-FileHash .\Plinth-setup.exe -Algorithm SHA256
```

Confirm that the printed digest matches the corresponding filename in `SHA256SUMS` before running the installer.

## Checking for Updates & Release Channels

To upgrade from 0.1.0 stable to 0.1.1, check for updates on the Stable channel. From 0.0.x or a 0.1.0 beta, save your work, quit Plinth and manually install the package that matches your architecture and installation method. Keep your settings and workspaces.

Plinth includes built-in update checks and download guidance, polling periodically at launch and during use:

1. **Check version and channel**: Open **Settings → General** (or **About**).
2. **Stable vs. Beta**: Switch between the **Stable** and **Beta** release channels at any time. Switching channels automatically cleans up any pending download from the other channel and warns clearly before downgrading across versions.
3. **Disable automatic checks**: In restricted or fully offline environments, disable automatic update checks in Settings or add the following to `config.json`:

```json
{
  "update": {
    "autoCheck": false
  }
}
```

> [!WARNING]
> **Upgrading from early macOS beta builds**: If you encounter a signature verification error when upgrading from an early beta (prior to `beta.4`), save all open documents, quit Plinth completely, download the latest `.dmg` for your architecture, verify it against `SHA256SUMS`, and install over the existing app.

## Uninstalling & Keeping Your Data

Before uninstalling, open a note and run **Show Current File in Folder**. Folders you opened stay in their original locations. Notes created through **New Workspace** may live inside the application data directory under `workspaces/`.

**Back up your notes before cleaning up.** On macOS, settings and built-in workspaces can share a directory. Portable Windows builds may keep notes in `data` beside the executable. Follow the [directory and backup guide](../workspace/data-and-backups.md) and verify your copy first.

## Further Reading

- [Quick Start](./quick-start.md)
- [Core Philosophy & File Safety](./philosophy.md)
- [Troubleshooting](../guides/troubleshooting.md)
