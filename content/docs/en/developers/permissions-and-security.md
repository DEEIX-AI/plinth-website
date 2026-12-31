# Security & Resource Model

Plinth keeps its extension surface minimal and safe by design: **all extensions are strictly declarative resource packs with zero executable code and zero process permissions.**

## Resource-Only Admission Rules

When scanning, staging, or installing an extension, Plinth evaluates **the entire package** as one unit:

- Version 0.1.3 supports `themes`, `styleOverlays`, `iconThemes` and standalone single-locale `localizations`. The 0.1.4 preview adds `templates` and optional `panels` that can invoke only templates in the same package.
- Any package declaring unsupported contributions or non-empty `permissions` is **rejected in full**—none of its resources are loaded or installed.
- Language packs (`localizations`) must contain exactly one locale and no other contribution types.
- In `cargo xtask plugin check <dir> --json`, a `resourceIssue` of `null` means the package meets admission rules; otherwise it reports the specific rejection reason.

## Archive & Asset Hardening

- **Path safety**: Symlinks, hidden files (`.git`, `.DS_Store`), absolute paths, backslashes, `..` traversal segments, drive prefixes, and case-insensitive path collisions are rejected.
- **Size & entry caps**: Compressed archives ≤ `40 MiB`, unpacked contents ≤ `20 MiB`, at most `4,096` entries, `plugin.json` ≤ `256 KiB`.
- **SVG restrictions**: File icon SVGs must be standalone vector files without `<script>`, `foreignObject`, embedded raster images, or `<use>` references.
- **Pinned downloads**: Catalog installs download only from the pinned GitHub Release tag and verify the 64-character SHA-256 digest before extracting.

## Catalog Review Rules

Every community extension submitted to [DEEIX-AI/plinth-registry](https://github.com/DEEIX-AI/plinth-registry) must follow these rules:

1. **Declarative resources only.** Never declare executable commands or process permissions.
2. **Offline-ready assets.** Bundle all fonts, icons, and covers locally inside the package; never fetch remote assets at runtime.
3. **Transparent licensing & zero private data.** Include `README.md` and `LICENSE` (preserving upstream palette, icon, and font licenses) and never include tokens, keys, or personal data.

> [!WARNING]
> Catalog checks verify the archive, digest and manifest. Licensing and content still need human review. Exclude `examples/`, `testdata/`, nested ZIPs and nested `plugin.json` files.

## Host Trust UI Protection

Confirmation dialogs for destructive or security-sensitive actions—such as permanent file deletion, restoring backups, and installing or removing extensions—are **always supplied by the Plinth host**. Even when an external language pack is active, these critical dialogs keep using built-in host strings so an untrusted translation cannot mislead the user.

## See Also

- [Overview](./overview.md)
- [Manifest Reference](./manifest.md)
- [Validation & Publishing](./publishing.md)
