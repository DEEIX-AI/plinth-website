# Validation & Publishing

With just **Python 3.11+**, you can validate extensions and build reproducible archives in [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions), then publish them to the official Plinth extension catalog via a GitHub Release and pull request.

## 1. Local Validation & Packaging

From the root of the `plinth-extensions` repository, run:

```sh
python3 scripts/check.py /path/to/my-ext --pack /path/to/my-ext.zip
```

The command prints:

- Pass/fail results for every check
- The path to the reproducible ZIP archive
- The 64-character lowercase hex **SHA-256 digest**
- A ready-to-save `registry/<id>.json` registration template

## 2. ZIP Archive & Package Limits

All official and community release ZIPs are strictly validated by `scripts/catalog.py`:

| Constraint | Limit |
| --- | --- |
| **Compressed archive size** | ≤ `40 MiB` |
| **Uncompressed total size** | ≤ `20 MiB` |
| **Total entry count** | ≤ `4,096` entries |
| **`plugin.json`** | Must sit at the archive root, strict JSON (no comments, duplicate keys, or trailing commas), ≤ `256 KiB` |
| **Compression method** | Unencrypted `STORED` or `DEFLATED` entries only; must pass CRC checks |
| **Forbidden paths / entries** | No symlinks, dotfiles starting with `.`, empty path segments, backslashes `\`, colons `:`, names ending in spaces or dots, or case-colliding paths |
| **Required docs** | Non-language-pack extensions must include `README.md` and `LICENSE` (preserving upstream palette/font licenses) |
| **Official language packs** | `official/language-<tag>/` allows only `plugin.json`, `listing.json`, and `ui/main.ftl` |

> [!TIP]
> The packager normalizes entry timestamps and file permissions, so rebuilding the same source produces an identical ZIP and SHA-256 digest for easy verification.

## 3. Automatic Category Derivation

You do not specify a catalog category manually — the catalog builder derives it from `contributes` in `plugin.json`:

- `themes` / `styleOverlays` → `themes`
- `iconThemes` → `icons`
- `localizations` → `languages`

## 4. Catalog Review Standards & Red Lines

Every package submitted to the official catalog undergoes both automated validation and maintainer review. Checking these items beforehand speeds up review significantly:

### General Rules

- **Resource-only packages**: Only `themes`, `styleOverlays`, `iconThemes`, and `localizations` are accepted; non-empty `permissions` are rejected.
- **Offline-ready, no external asset URLs**: All fonts, icons, covers, and resources must be bundled inside the package. Do not fetch remote assets at runtime.
- **No hidden files or symlinks**: Exclude `.DS_Store`, `.git`, hidden config files, symlinks, and special files.
- **License and documentation required**: Non-language-pack extensions must ship clear `README.md` and `LICENSE` files (retaining upstream licenses and attribution for adapted palettes, fonts, or icons).
- **No private data or secrets**: Never include personal data, API keys, tokens, or telemetry scripts.

### Per-Category Quality Rules

- **Themes (`themes`, `styleOverlays`)**: Verify text and interactive control contrast in both light and dark modes (run `cargo xtask theme check <dir> --json` if you have a source checkout; see [Theme Tokens Reference](./theme-tokens.md)). Including a `cover.webp` and six opaque 6-digit hex RGB colors in `[palette]` (for automatic `themePreview` generation) is recommended.
- **Icon themes (`iconThemes`)**: SVGs must be standalone vector files with no `<script>`, `foreignObject`, embedded images, or `<use>`; each icon must be ≤ `256 KiB` and PNG dimensions ≤ `1,024 px`.
- **UI language packs (`localizations`)**: Must declare a single locale with no other contribution types. Translation placeholders (such as `{ $version }`) must match the built-in English baseline exactly.

## 5. Submit a Catalog Pull Request

1. Push your extension source to your own **public GitHub repository**.
2. Create a GitHub Release matching `version` in `plugin.json` (for example, tag `v1.0.0`) and attach `my-ext.zip`.
3. Fork `DEEIX-AI/plinth-extensions` and **only add** `registry/<id>.json` (conforming to [registration.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/registration.schema.json)):

```json
{
  "id": "yourname.warm-paper",
  "version": "1.0.0",
  "repository": "yourname/warm-paper",
  "tag": "v1.0.0",
  "asset": "warm-paper.zip",
  "sha256": "<64-char lowercase hex SHA-256>",
  "minPlinth": "0.1.0-beta.5",
  "summary": {
    "en": "Warm paper-inspired reading theme with light and dark palettes.",
    "zh": "温暖纸张风格的读写主题，内置浅色与深色两套配色。"
  }
}
```

4. Open a pull request and confirm each checklist item in the PR template.
5. **Never edit `index.json` by hand** — after the PR merges into `main`, GitHub Actions validates and commits the refreshed catalog index automatically.

## 6. Common Validation Failures & Rejection Reasons

| Error / Rejection Reason | Cause & Fix |
| --- | --- |
| `strict JSON` / duplicate key | `plugin.json` contains comments, trailing commas, or duplicate keys — convert it to strict standard JSON |
| `SHA-256 mismatch` | The uploaded Release ZIP differs from the archive validated locally — re-upload and refresh the digest from `check.py` |
| `Missing README.md / LICENSE` | Required docs are missing from a non-language-pack extension — add them, bump the version, and repack |
| `index.json modified` | `index.json` was accidentally committed in the PR — restore it with `git checkout origin/main -- index.json` |
| `repository changed` | Changing `repository` on an already-listed extension is blocked by default; legitimate moves require confirmation from the original maintainer and manual review (see [Maintenance & Releases](./maintenance.md)) |
| `id already exists` / `plinth.*` | ID collision or unauthorized use of the reserved `plinth.*` prefix |
| Overwriting a published Release asset | Any byte change requires incrementing the SemVer version and publishing a new Release; never overwrite old assets |
| Contrast or placeholder failure | Theme text/control contrast is below threshold, or language pack Fluent variables do not match the baseline |

> [!NOTE]
> Automated checks (`catalog.py`, `translations.py`, `unittest`) validate structure, digests, and baseline rules only. They do not guarantee licensing approval.

## See Also

- [Theme Tokens Reference](./theme-tokens.md)
- [Maintenance & Releases](./maintenance.md)
- [Security & Resource Model](./permissions-and-security.md)
- [Quick Start](./quick-start.md)
