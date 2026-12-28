# Writing Templates & Right Sidebar

> [!NOTE]
> Planned for Plinth 0.1.4. Version 0.1.3 cannot load extension templates or panels. Until release, test locally with a desktop development build that supports them.

Each template adds an insertion command to the command palette. An optional right sidebar panel can expose the same commands. Both entry points read the same Markdown file.

## Create a dated heading

Create a `notes/` directory. Include a nonempty `README.md` describing the extension and a `LICENSE` stating its terms. Save this manifest as `notes/plugin.json`.

```json
{
  "id": "example.notes",
  "name": "Note tools",
  "version": "1.0.0",
  "contributes": {
    "templates": [
      {
        "id": "date",
        "title": "Insert dated heading",
        "path": "date.md"
      }
    ],
    "panels": [
      {
        "id": "notes",
        "title": "Note tools",
        "actions": [
          "date"
        ]
      }
    ]
  }
}
```

Save the following as `date.md` beside the manifest.

```markdown
## {{date}}

{{cursor}}
```

## Install and test

Run this command from [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions). Substitute your own paths and keep the ZIP outside its source folder.

```sh
python3 scripts/check.py /path/to/notes --pack /path/to/notes.zip
```

1. Choose **Settings → Extensions → Install Manually**. Select the ZIP, review the commands and panel, then confirm installation and enable the extension.
2. In an editable local Markdown note, press **F1** on an empty line and choose **Insert dated heading**. Check that today's date appears and the caret sits below the heading. Undo once to restore the original text.
3. Press **F1** again and choose **Open Note tools**. Run the action from the right sidebar and compare the result.
4. Disable the extension. Its commands and panel should disappear, leaving the inserted heading in the note.

## Manifest rules

- List 1–256 templates under `templates`. Give each a unique local `id` and a path to a UTF-8 `.md` or `.markdown` file up to 1 MiB. Include text or document properties. Whitespace and `{{cursor}}` markers alone are insufficient.
- Omit `panels` for palette-only commands. A package may declare one native panel. Its `actions` list must contain at least one distinct template ID from this package, in display order. It cannot run scripts or invoke other extensions.
- Titles occupy a single line of 1–80 characters. The optional panel `description` allows up to 240 characters. For localized titles, use `%key%` and provide translations in the [locale tables](../manifest.md).
- Templates and panels share the **Templates** category. Reserve `example.*` for local tests. To submit your own extension, use your own ID and content. Wait for a compatible stable release, then set `--min-plinth` to the earliest compatible version you tested. See [Validation & Publishing](../publishing.md).

[Using templates and troubleshooting](../../customization/extensions.md) · [Official callouts source](https://github.com/DEEIX-AI/plinth-extensions/tree/main/official/callouts)
