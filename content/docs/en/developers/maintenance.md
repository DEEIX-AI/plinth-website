# Maintenance & Releases

Use [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) for community listings, updates and withdrawals. Maintain official packages, translations and tools in [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions).

## Community Extension Lifecycle

| Scenario | Required Action |
| --- | --- |
| Publish an update | If bytes or location change, bump the version and publish a new asset. Update the version, tag, filename and SHA-256 in the existing `registry/<id>.json`. Keep the repository and older assets intact. |
| Withdraw a listing | In the same PR, delete `registry/<id>.json` and append the ID to `withdrawn.json`. Explain why and confirm ownership. Withdrawn IDs stay reserved. Installed copies remain in place. |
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
5. An ordinary merge keeps the last verified official index. The release workflow verifies the public stable desktop tag, language baseline and packages before publishing eligible assets and updating the official `index.json`.
6. Check the next [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) sync. It runs hourly, on main updates or on demand. After verification, `official.rev` records the official catalog revision and `index.json` combines official and community entries.

## Syncing Official Language Packs & Translation Baseline

Simplified Chinese and English are built in. Edit the 12 additional official language packs in `plinth-extensions/official/language-<tag>/ui/main.ftl`.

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
4. Run the validation and packaging steps above in `plinth-extensions`. Verify that the stable release workflow compared the messages exported from the matching tag, then check both indexes. See the [official release guide](https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/catalog.md).

## See Also

- [Validation & Publishing](./publishing.md)
- [Language Packs](./contributes/language-packs.md)
- [Contributing & Building](./contributing.md)
