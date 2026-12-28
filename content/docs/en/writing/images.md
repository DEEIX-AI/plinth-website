# Images & Attachments

Plinth references images and attachments using **standard relative paths** by default. Move your notes folder to another drive, store it in iCloud or Dropbox, or push it to a Git repository—every image stays intact.

## 4 Ways to Insert Images

1. **Paste a screenshot from the clipboard**: Press `⌘V` / `Ctrl+V`. Plinth saves the image to your configured attachment folder and inserts `![...](relative-path)`.
2. **Drag and drop image files**: Drag `.png`, `.jpg`, `.webp`, `.gif`, `.svg`, and other image files from Finder or File Explorer into the editor. Plinth copies them into your attachment folder and inserts the link.
3. **Slash menu**: Type `/image` to pick a local image from the file chooser.
4. **Write it manually**: Use standard Markdown or compatible Obsidian embed syntax:

```markdown
![Architecture diagram](./assets/diagram.png)
![[diagram.png]]
```

> [!TIP]
> You can also set a fixed display width with an HTML `<img>` tag (for example, `<img src="./assets/diagram.png" width="480" alt="Diagram" />`). Both Live Preview and exports preserve it.

## Attachment Folder & Naming Rules

New profiles save pasted images in an `assets/` subfolder beside the document. Upgrading to 0.1.1 preserves your preferences and leaves existing files in place.

In **Settings → Images & Attachments**, choose a destination with the system folder picker. Open **Naming & Links** to preview the Markdown or HTML that pasting an image will insert. You can also configure paths and filename templates in the global `config.json` or the workspace’s `.plinth/config.json`.

```json
{
  "markdown": {
    "imageFolder": "./assets",
    "imageName": "${filename}-${date}"
  }
}
```

Common folder strategies:

| Strategy | Example Config | Best For |
| --- | --- | --- |
| Shared folder in the workspace | `"${workspace}/assets"` | Share one image folder across notes |
| Sibling subfolder next to the note | `"./assets"` | Self-contained folders you can move individually |
| Same folder as the note | `"."` | Lightweight single-note directories |

For Git-collaborated workspaces, commit `.plinth/config.json` to the repository so every contributor saves pasted images to the same path.

## Remote Images & Privacy

Starting with 0.1.1, Plinth blocks remote images by default and keeps your explicit preference when you upgrade. Click a placeholder to open settings or retry a failed load. If you enable remote images, the preview contacts the image host. To explicitly block requests, set the following option.

```json
{
  "markdown": {
    "remoteImages": false
  }
}
```

## Cleaning Up Unused Images

Long-term writing and frequent screenshots can leave orphaned files behind in your attachment folder:

- Run **Clean Up Unused Images** from the Command Palette.
- During the scan, Plinth only checks the configured attachment folder and **skips external files outside the scan directory**, avoiding accidental removal of images still referenced by other workspaces.
- Removed images are safely moved to your **system Trash / Recycle Bin** rather than permanently deleted.

## How Images Are Handled on Export

- **HTML**: Enable `export.htmlInlineAssets` to inline local relative images into a single self-contained `.html` file with no broken links when shared.
- **PDF / PNG**: Images are embedded sharply at their rendered layout width.
- **Markdown**: Dependent relative-path attachments are gathered alongside the exported note.

## Further Reading

- [Export, Cloud Drives & Git](../workspace/export-and-sync.md)
- [Copy & Paste](../guides/copy-and-paste.md)
- [Settings & Config Files](../customization/settings-and-config.md)
