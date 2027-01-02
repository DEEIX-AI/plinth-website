# Maintenance & Releases

Use [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) for community listings, updates and withdrawals. Maintain official packages, translations and tools in [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions).

## Community Extension Lifecycle

| Scenario | Required Action |
| --- | --- |
| Publish an update | If bytes or location change, bump the version and publish a new asset. Update the version, tag, filename and SHA-256 in the existing `plugins/<id>.json`. Keep the repository and older assets intact. |
| Withdraw a listing | In the same PR, delete `plugins/<id>.json` and append the ID to `withdrawn.json`. Explain why and confirm ownership. Withdrawn IDs stay reserved. Installed copies remain in place. |
| **Deprecation & replacement** | Before or alongside removal, mark the extension as deprecated in your repository's `README.md` and latest Release notes and link to the recommended replacement. |
| **Repository rename or ownership transfer** | `scripts/catalog.py` blocks changes to an existing extension's `repository` field by default. Legitimate moves or transfers must be publicly confirmed by the original maintainer and manually approved by catalog maintainers. |
| **Emergency security takedown** | If malicious behavior, severe vulnerabilities, infringement, or host safety risks are found, maintainers may remove the listing immediately and record the reason in the corresponding Issue or PR. |

> [!NOTE]
> The catalog holds up to `1,000` unique extension IDs. Both `en` and `zh` values in `summary` must be `1–240` printable characters.

## Official Extension Release Workflow (Maintainers)

Official packages live in `plinth-extensions/plugins/`. After a merge, the workflow publishes eligible resources against the current stable desktop and records verified downloads under `releases/`. Language packs follow a verified stable desktop tag.

The registry syncs hourly. Check the revision in `official.rev` and the versions and digests in `index.json`.

## Syncing Official Language Packs & Translation Baseline

Simplified Chinese and English are built in. Edit the 12 additional official language packs in `plinth-extensions/plugins/language-<tag>/ui/main.ftl`.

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
4. Run the validation and packaging steps above in `plinth-extensions`. Verify that the stable release workflow compared the messages exported from the matching tag, then check the release records and registry snapshot. See the [official release guide](https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/catalog.md).

## See Also

- [Validation & Publishing](./publishing.md)
- [Language Packs](./contributes/language-packs.md)
- [Contributing & Building](./contributing.md)
