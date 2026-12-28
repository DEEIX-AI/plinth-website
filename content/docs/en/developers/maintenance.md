# Maintenance & Releases

This guide covers long-term lifecycle rules for listed community extensions (version bumps, deprecation, removal, and repository moves), plus the release and baseline-sync workflow for official extensions and the 12 official language packs.

## Community Extension Lifecycle

| Scenario | Required Action |
| --- | --- |
| **Publishing a new version** | Any byte change to package contents **requires incrementing the SemVer version** (`MAJOR.MINOR.PATCH`). Create a new GitHub Release and upload the new archive (**never overwrite existing Release assets** and never downgrade versions), then open a PR updating `version`, `tag`, `asset`, and `sha256` in `registry/<id>.json`. |
| **Voluntary removal** | Open a PR deleting `registry/<id>.json` and state the reason in the PR description. Removal stops discovery and update prompts for new users, but **does not uninstall copies already installed locally**. |
| **Deprecation & replacement** | Before or alongside removal, mark the extension as deprecated in your repository's `README.md` and latest Release notes and link to the recommended replacement. |
| **Repository rename or ownership transfer** | `scripts/catalog.py` blocks changes to an existing extension's `repository` field by default. Legitimate moves or transfers must be publicly confirmed by the original maintainer and manually approved by catalog maintainers. |
| **Emergency security takedown** | If malicious behavior, severe vulnerabilities, infringement, or host safety risks are found, maintainers may remove the listing immediately and record the reason in the corresponding Issue or PR. |

> [!NOTE]
> The catalog holds up to `1,000` unique extension IDs. Both `en` and `zh` values in `summary` must be `1–240` printable characters.

## Official Extension Release Workflow (Maintainers)

Official extensions live under `DEEIX-AI/plinth-extensions/official/<dir>/`. Each directory's `listing.json` is used only for catalog indexing and is **excluded from the release ZIP**.

1. Update files under `official/<dir>/` and bump `version` in `plugin.json`.
2. Check that the `en` and `zh` descriptions in `listing.json` are concise, accurate, and within length limits.
3. Run the full validation suite locally in the extensions repository:

```sh
.venv/bin/python scripts/translations.py --coverage
.venv/bin/python -m unittest discover -s scripts
.venv/bin/python scripts/catalog.py
```

4. Confirm that the generated `dist/index.json` looks right, and **do not commit `index.json` to your PR**.
5. After the PR merges into `main`, `.github/workflows/catalog.yml` runs `validate` followed by an idempotent `publish` job:
   - Creates GitHub Releases for new versions and uploads reproducible ZIP archives.
   - Verifies the SHA-256 digest of every published asset.
   - Commits the refreshed `index.json` automatically.
6. If verifying a freshly uploaded asset hits a transient GitHub Release CDN 404, simply rerun the failed Actions job (`publish()` is idempotent).

## Syncing Official Language Packs & Translation Baseline

Plinth builds in `en-US` and `zh-CN`. All 12 additional official UI language packs are distributed solely through the online catalog in `DEEIX-AI/plinth-extensions`—the main repository no longer bundles offline snapshots. `official/language-<tag>/ui/main.ftl` is the single source of truth.

Whenever built-in Fluent strings or variables are added, edited, or removed in the main Plinth repository, sync them as follows:

```sh
export EXT=../plinth-extensions

# 1. Export the latest translation baseline from the main Plinth repo
cargo test --locked -p plinth-i18n --lib
cargo run --locked -p plinth-i18n --example translation-baseline -- "$EXT/translations/baseline.json"

# 2. Diff old and new baselines in the extensions repo
cd "$EXT"
git show HEAD:translations/baseline.json > .venv/previous.json
.venv/bin/python scripts/translations.py --diff .venv/previous.json
```

3. Review **variable additions/removals** closely (for example, a message gaining or dropping `{ $platform }`) as well as changes to host-reserved keys. Update affected official language packs and bump their versions.
4. Run `.venv/bin/python scripts/translations.py --coverage`, `.venv/bin/python -m unittest discover -s scripts`, and `.venv/bin/python scripts/catalog.py` in `plinth-extensions`. After merging to `main`, CI automatically publishes the new ZIPs and refreshes `index.json`.

## See Also

- [Validation & Publishing](./publishing.md)
- [Language Packs](./contributes/language-packs.md)
- [Contributing & Building](./contributing.md)
