# Validation & Publishing

Build the ZIP with Python 3.11 or later and the tools in [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions). Attach it to your own GitHub Release and submit a listing to [plinth-registry](https://github.com/DEEIX-AI/plinth-registry).

## 1. Local Validation & Packaging

From the root of the `plinth-extensions` repository, run:

```sh
python3 scripts/check.py /path/to/warm-paper --pack /path/to/warm-paper.zip
```

The command prints:

- Pass/fail results for every check
- The path to the reproducible ZIP archive
- The 64-character lowercase hex **SHA-256 digest**
- Eligible community packages also get a `registry/<id>.json` draft. Fill in the repository, bilingual summary and minimum tested desktop version.

Reserve `example.*` for local tests and `plinth.*` for official packages. Templates and panels are planned for 0.1.4. Version 0.1.3 cannot load them. Test locally in a development build until a compatible stable release ships. After testing that release, add `--min-plinth VERSION` to the packing command, replacing `VERSION` with the earliest compatible version you tested. Without this option a template package produces a ZIP and digest only.

## 2. ZIP Archive & Package Limits

Check the archive before uploading it. The registry checks the published asset and its manifest again.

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
- `templates` / `panels` → [`templates`](./contributes/templates.md) (0.1.4 preview)

## 4. Catalog Review Standards & Red Lines

Every package submitted to the official catalog undergoes both automated validation and maintainer review. Checking these items beforehand speeds up review significantly:

### General Rules

- Use only the [supported declarations](./manifest.md). Exclude nonempty `permissions`, nested manifests, other ZIPs, `examples/` and `testdata/`.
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
2. Create a GitHub Release matching `version` in `plugin.json` (for example, tag `v1.0.0`) and attach `warm-paper.zip`.
3. Fork [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) and add only `registry/<id>.json`. Follow the [registration schema](https://github.com/DEEIX-AI/plinth-registry/blob/main/schemas/registration.schema.json) and replace the sample values below, including the actual SHA-256 of the asset.

```json
{
  "id": "yourname.warm-paper",
  "version": "1.0.0",
  "repository": "yourname/warm-paper",
  "tag": "v1.0.0",
  "asset": "warm-paper.zip",
  "sha256": "<64-char lowercase hex SHA-256>",
  "minPlinth": "0.1.3",
  "summary": {
    "en": "Warm paper-inspired reading theme with light and dark palettes.",
    "zh": "温暖纸张风格的读写主题，内置浅色与深色两套配色。"
  }
}
```

4. Follow the [submission checklist](https://github.com/DEEIX-AI/plinth-registry/blob/main/CONTRIBUTING.md) and open a PR. Keep the source and ZIP in your repository.
5. Leave `index.json` and `official.rev` to the workflow. Version 0.1.3 reads only the official catalog and cannot discover new community listings in the store.

## 6. Common Validation Failures & Rejection Reasons

| Error / Rejection Reason | Cause & Fix |
| --- | --- |
| `strict JSON` / duplicate key | `plugin.json` contains comments, trailing commas, or duplicate keys — convert it to strict standard JSON |
| `SHA-256 mismatch` | Compare the downloaded ZIP with the validated original. Correct a transcription error in the listing. If the ZIP must change, publish a new version and keep the original asset |
| `Missing README.md / LICENSE` | Required docs are missing from a non-language-pack extension — add them, bump the version, and repack |
| Generated files changed | Exclude changes to `index.json` and `official.rev` from the PR and keep the registration file |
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
