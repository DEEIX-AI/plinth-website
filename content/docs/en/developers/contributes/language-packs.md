# Language Packs

Plinth uses Mozilla **Fluent (`.ftl`)** files to manage UI translations. **Simplified Chinese** and **English** are built in and require no installation; the remaining **12 official language packs** are maintained as declarative resource extensions in [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) and distributed through the catalog.

> [!IMPORTANT]
> **Security invariant**: Language packs cannot declare permissions or other contribution types. Confirmation dialogs for destructive or security-sensitive actions always use built-in host copy and cannot be overridden by a language pack.

## 1. Manifest Structure (`plugin.json`)

Each language pack must contain **exactly one BCP 47 locale**, using that language's autonym as `name`:

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "example.fr",
  "name": "Français",
  "version": "1.0.0",
  "contributes": {
    "localizations": [
      { "locale": "fr-FR", "name": "Français", "dir": "ui" }
    ]
  }
}
```

Official language pack directories under `official/language-<BCP47>/` may contain only these three files:

```text
official/language-fr-FR/
├── plugin.json     # id must be plinth.locale-fr-fr
├── listing.json    # Store index metadata only; excluded from release ZIP
└── ui/
    └── main.ftl    # UTF-8 encoded Fluent translation file
```

## 2. Writing Fluent Translations (`ui/main.ftl`)

Preserve the original message keys and variable placeholders from `crates/plinth-i18n/locales/en-US/` in the main Plinth repository or `translations/baseline.json` in the extensions repository:

```ftl
common-save = Enregistrer
settings-title = Réglages
settings-theme-removed = Thème { $id } supprimé
```

Key validation rules:

- **Partial translations are allowed**: Only include translated entries. Missing keys or entries that fail formatting automatically fall back to English.
- **Placeholders must match exactly**: If the built-in English message declares only `{ $version }`, adding `{ $platform }` or omitting `{ $version }` **blocks installation and updates**.
- **No duplicate keys, valid UTF-8, and valid Fluent syntax**.
- **Localizing extension metadata**: To translate the extension's own title and description on the Extensions page, use `locales/<tag>.json` separately instead of putting those strings in `ui/main.ftl`.

## 3. Check Coverage and Diffs in `plinth-extensions`

```sh
cd plinth-extensions
python3 -m venv .venv
.venv/bin/python -m pip install --require-hashes -r translations/requirements.txt

# Inspect coverage and errors across all 12 official language packs
.venv/bin/python scripts/translations.py --coverage

# Run the full unit test suite and catalog build check
.venv/bin/python -m unittest discover -s scripts
.venv/bin/python scripts/catalog.py
```

If you have the Plinth source locally, you can also run `cargo xtask plugin check` to see `translated`, `total`, and `unknown` (misspelled or deprecated keys) for a single language pack.

## 4. All 12 Official Language Packs

The single source of truth for edits is `DEEIX-AI/plinth-extensions/official/language-<tag>/ui/main.ftl`:

`zh-TW`, `ja-JP`, `ko-KR`, `de-DE`, `fr-FR`, `es-ES`, `pt-BR`, `it-IT`, `nl-NL`, `pl-PL`, `sv-SE`, `hi-IN`

Follow [Maintenance & Releases](../maintenance.md) to prepare pack versions and the translation baseline. The verified stable release workflow publishes the ZIPs. Ordinary documentation merges keep the public index unchanged.

## 5. Selection and Fallback Behavior

- **Follow system**: Automatically matches an installed and enabled language pack.
- **Manual selection**: Persisted by extension ID and locale tag.
- **Disable or uninstall**: Gracefully reverts to the built-in language immediately; re-enabling the same pack restores the previous choice.
- **Switch back to a built-in language**: Clears the external language preference.

## Further Reading

- **Official examples you can reference**: [official/language-ja-JP](https://github.com/DEEIX-AI/plinth-extensions/tree/main/official/language-ja-JP) · [official/language-fr-FR](https://github.com/DEEIX-AI/plinth-extensions/tree/main/official/language-fr-FR) · [Language Pack Maintenance Notes](https://github.com/DEEIX-AI/plinth-extensions/blob/main/translations/README.md)
- [Maintenance & Releases](../maintenance.md) (including commands to sync the `baseline.json` translation baseline)
- [Extensions & Language Packs (User Guide)](../../customization/extensions.md)
- [Security & Resource Model](../permissions-and-security.md)
