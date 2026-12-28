# Quick Start

Write a packing list and link to it from a trip plan. By the end you’ll have two Markdown files you can open in any text editor. If you need the app first, see [Installation & Updates](./install.md).

## Choose where to save your notes

Create an empty folder called `Trip` on your computer. Choose **Open Folder** on the start page and select it. Reopen that folder whenever you want to continue.

You can also [open an existing folder](./migrating.md). If you choose **New Workspace**, Plinth creates a folder under `workspaces/` on this computer.

![Workspace start page featuring unified search, New Note, Open Folder, and Recent list](../assets/home.png)

## Write a packing list

Create `Packing.md` in the file tree. Paste these lines into the empty note and press `⌘S` on macOS or `Ctrl+S` on Windows and Linux.

```markdown
# Weekend trip

- [ ] Charger
- [ ] Umbrella
```

Check an item and switch to [source mode](../writing/live-preview.md). The `[ ]` at the start of that item changes to `[x]`. Save again and you can see the change in any text editor.

![Live Preview rendering headings, lists, and inline imagery as you type](../assets/md-write.png)

## Link the notes

Create `Plan.md` in the same folder. Type `Check the [packing list](Packing.md) before leaving.` and save. [Follow the link](../writing/links.md) to check that your item is still marked as packed.

## Where did my files go?

Search for **Show Current File in Folder** in the [command palette](../interface/command-palette.md). Open `Trip` and look for these files.

```text
Trip/
├── Plan.md
└── Packing.md
```

To move your notes to another computer, copy the entire `Trip` folder so the link still works. If you add images, take their folder too. See the [directory trees](../workspace/data-and-backups.md) for built-in workspaces and settings.

## Next steps

- [Add a photo](../writing/images.md)
- [Search across the folder](../workspace/search-and-replace.md)
- [Export a PDF](../workspace/export-and-sync.md)
- [Recover an unsaved draft](../workspace/autosave-and-conflicts.md)
- [Look up shortcuts](../customization/shortcuts.md)
