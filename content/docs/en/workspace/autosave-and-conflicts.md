# Auto Save, Recovery & Conflicts

## Recover your writing first

If the missing text is still visible in a window, copy it to a separate file before restarting or resolving a conflict.

| What happened? | What to try |
| --- | --- |
| You chose Don’t Save | Look for **View Drafts…** in Settings. Plinth keeps nonempty discarded drafts for 30 days. Save a copy of the one you need. |
| You saved over an earlier version | Open the file and run **Local Version History…** in the [command palette](../interface/command-palette.md). Filter by time or text. Keep a copy of the current file before restoring. |
| Plinth quit or a window closed | Reopen Plinth with the same user account on the same computer. Check restored tabs. Hot Exit (`editor.hotExit`) can keep unsaved edits locally. |
| A cloud service or another editor changed the file | Keep both copies. Compare their contents before saving the changes you want. |
| You deleted the file | Check the system Trash, the workspace’s `.trash/` folder or your backup, depending on how you deleted it. |

If you still can’t find the text, keep a copy of the [state directory](./data-and-backups.md). Drafts and local history can only recover content recorded on this computer.

## When does Plinth save to the original file?

In **Settings → Files & Saving**, you can turn these two switches on or off independently. For an untitled document, press `⌘S` / `Ctrl+S` first to choose a file location.

- **Auto Save** defaults to **Immediately** in 0.1.7. In **Settings → Files & Saving**, you can also choose 1, 2, 3, 5 or 10 seconds. Each edit restarts the timer. If you disabled Auto Save, it stays off.
- **Save on Switch** is off by default. Enable it separately to save changes before switching files.

With both switches on, Plinth saves as soon as either condition is met. To save only when switching files, turn off **Auto Save** and turn on **Save on Switch**. With both off, press `⌘S` / `Ctrl+S` to save manually.

Every save uses **atomic writes**: Plinth writes to a temporary file first and replaces the original only after it succeeds, preventing corrupted documents during power loss or sudden out-of-space conditions.

## External Changes & Conflict Diff

When you use Plinth alongside Git, cloud storage, a code editor, or an AI assistant on the same folder, Plinth watches disk changes in real time:

- **No unsaved local edits**: Silently reloads the latest version from disk.
- **Auto Save hits an external conflict**: If the current note cannot auto-save when switching notes because of an external conflict, Plinth keeps the conflicted tab intact in the tab bar and opens the new file beside it so neither version overwrites the other.
- **Both local and disk versions changed**: Plinth never guesses which side wins. It displays a diff view highlighting added and removed lines so you can choose:
  - **Keep local version**: Write the editor draft back to disk.
  - **Reload from disk**: Discard the conflicted local draft and sync with the latest file on disk.
  - **Merge manually**: Compare the diff line by line and save once reconciled.

![Conflict diff view displayed when an unsaved local draft diverges from external disk modifications](../assets/conflict-diff.png)

## Conflict Policy (`sync.conflictPolicy`)

Configure the default conflict behavior in `config.json`:

- `"auto-merge"` (default): Attempts to merge non-overlapping edits automatically and prompts you whenever overlapping conflicts occur.
- `"always-ask"`: Always opens the diff view for your confirmation whenever both disk and local copies have changed.

> [!CAUTION]
> Local draft recovery and Hot Exit are not off-site backups. Pair them with regular one-way external backups (such as Time Machine, an external drive, or a 3-2-1 backup plan) to protect important notes. See [Notes, settings and backups](./data-and-backups.md).

## See Also

- [Notes, settings and backups](./data-and-backups.md)
- [Core Philosophy & File Safety](../getting-started/philosophy.md)
- [Export, Cloud Drives & Git](./export-and-sync.md)
- [Terminal & AI Assistants](../guides/terminal-and-ai.md)
