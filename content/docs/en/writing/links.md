# Links & WikiLinks

Plinth supports standard Markdown links (inline and reference-style), external URLs, and Obsidian-style `[[WikiLinks]]`, while keeping internal references intact when you move or rename files.

## Standard Markdown Links

```markdown
[Plinth Website](https://plinthwrite.com)
[Quick Start](../getting-started/quick-start.md)
[Jump to section](#heading-anchor)
```

- **Insert shortcut**: Press `⌘K` (Windows / Linux: `Ctrl+K`) to quickly insert or wrap a link.
- **Paste a URL over selected text**: Select "Official Docs" and press `⌘V` with `https://plinthwrite.com` on your clipboard to turn it into `[Official Docs](https://plinthwrite.com)`.
- **Reference-style links**: Move long URLs to the bottom of the file to keep prose readable:

```markdown
See the [Plinth Extensions repository][ext] for details.

[ext]: https://github.com/DEEIX-AI/plinth-extensions
```

## `[[WikiLinks]]`

If you prefer linking notes by title as in Obsidian, Plinth supports these forms natively:

| Syntax | Behavior |
| --- | --- |
| `[[Note Name]]` | Link to a note with that name in the workspace |
| `[[Note Name\|Display Text]]` | Show custom alias text |
| `[[folder/Note Name]]` | Disambiguate duplicate note names with a relative path |
| `[[Note Name#Subheading]]` | Jump to a specific heading anchor in the target note |
| `[[#Current Page Section]]` | Jump to a heading in the current note |

Type `[[` to open workspace note autocomplete; keep typing keywords and press Enter to insert.

## Following Links & Finding References

- **Click to open & duplicate-name disambiguation**: Click (or hold `⌘` / `Ctrl` and click) a link to jump to the target note or open an external URL in your default browser. If a short link like `[[Note]]` matches multiple similarly close files in the workspace, Plinth displays a **candidate picker** so you can choose the exact target instead of guessing.
- **Cross-file heading anchors**: Links containing `#Heading` automatically scroll straight to the matching heading.
- **Finding references**: Plinth does not inject intrusive "linked mentions" blocks at the bottom of your Markdown files. To find where a note is referenced, use workspace search (`⇧⌘F`) for its filename or title.

## Automatic Link Updates on Rename & Move

When you rename or move a note in the Plinth file tree—or run `plinth mv old.md new.md` in a terminal:

- **Relative Markdown links**, **reference-style link definitions**, and **`[[WikiLinks]]`** across the workspace are updated together.
- If a short link is ambiguous because multiple notes share the same name, Plinth leaves it untouched rather than risking a wrong rewrite, and expands it to a relative path when needed.
- Directories ignored by `.gitignore` or `files.exclude` are skipped.
- In the terminal, run `plinth mv --dry-run old.md new.md` first to preview how many links will be updated before applying changes (see [Command Line & URIs](../guides/command-line.md)).

## Further Reading

- [Images & Attachments](./images.md)
- [Migrating from Obsidian or Typora](../getting-started/migrating.md)
- [Workspaces & Files](../workspace/folders-and-files.md)
- [Command Line & URIs](../guides/command-line.md)
