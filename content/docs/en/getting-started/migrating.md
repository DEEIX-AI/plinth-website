# Migrating from Obsidian or Typora

Open the folder containing your `.md` files to read and edit them. **Saving in the original folder changes the original files.** Use a copy for your first trial.

## Test one note

1. Let your cloud drive download the notes and attachments. Copy the entire folder, keeping its subfolders together.
2. Choose **Open Folder** and select the root of the copy. Pick a note with an image, a link to another note and a table.
3. Follow the link and check the target, especially if titles repeat. Compare any special syntax with the original in [source mode](../writing/live-preview.md).
4. Paste a new image into the copy, save and reopen it in your previous app. Check where the image landed and adjust [attachment settings](../writing/images.md) if needed.

Once satisfied, open the original folder. Save and wait for sync before switching editors. If both copies changed, [compare the edits](../workspace/autosave-and-conflicts.md).

The stable desktop app has no general bulk import menu for Notion exports or proprietary backups. If your previous app can export Markdown with attachments, unpack the export and check it as described above.

## Coming from Obsidian

- **WikiLinks.** Try `[[Packing]]`, `[[Packing|Checklist]]` and `[[Packing#Documents]]`. If names repeat, check the target folder. See [Links & WikiLinks](../writing/links.md).
- **Embedded images.** Compare `![[Ticket.png]]` with `![](Images/Ticket.png)`. For a missing image, first confirm it’s downloaded, then check the filename and path.
- **Properties.** Edit one [property](../writing/front-matter.md) in a copy. After saving, compare dates, tags and comments in the YAML at the top of the file.
- **Plugin content.** Plinth doesn’t run Dataview or Templater. Save important query results as static tables in the original app. Keep using Obsidian for the graph and `.canvas` boards.

## Coming from Typora

1. Check images first. A link like `![](Images/Ticket.png)` depends on the folder structure. Absolute paths may break on a new computer.
2. Check line breaks and blank paragraphs in [source mode](../writing/live-preview.md), then compare [equations](../writing/math.md) and [tables](../writing/tables.md).
3. If you use custom CSS, choose fonts and a theme in [appearance settings](../customization/themes-and-typography.md). Plinth can’t load Typora CSS themes directly.
4. If you share PDFs, [export](../workspace/export-and-sync.md) a document with a long table and images to check page breaks.

## Further Reading

- [Core Philosophy & File Safety](./philosophy.md)
- [Markdown Guide](../writing/markdown.md)
- [Links & WikiLinks](../writing/links.md)
- [Notes, settings and backups](../workspace/data-and-backups.md)
- [Settings & Config Files](../customization/settings-and-config.md)
