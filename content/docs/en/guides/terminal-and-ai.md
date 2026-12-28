# Terminal & AI Assistants

Plinth pairs a built-in Terminal with live filesystem watching so you can share the exact same plain-text folder with Git, build scripts, Claude Code, Codex, Cursor, or any external editor.

## Built-In Terminal

Plinth includes a native terminal powered by `plinth-pty` for running commands alongside your docs:

- **Opening the panel**: Search for **Terminal** in the Command Palette or press its bound shortcut to show or hide the terminal panel.
- **Working directory**: Follows the root directory of your currently open workspace automatically.
- **Common uses**: Running `git status` / `git diff` / `git commit`, previewing link updates with `plinth mv --dry-run`, validating extensions with `python3 scripts/check.py`, or running static site previews.

> [!NOTE]
> The built-in Terminal relies on the `plinth-pty` helper binary bundled with desktop installers. If you build from source, compile both crates together:
> `cargo build --locked -p plinth -p plinth-pty`

## Working with AI Assistants & External Editors

No plugins, MCP servers, hooks, or custom skills are required—**simply open the same folder in both Plinth and your external tool**.

### Recommended Workflow

1. Open your docs folder in Plinth and open the same directory in Claude Code, Codex, Cursor, or VS Code.
2. Let the external tool read, search, and edit `.md` files with its normal file tools.
3. Plinth watches the folder on disk:
   - **No unsaved edits**: Reloads the updated file automatically.
   - **Unsaved edits in progress**: Triggers the [external conflict comparison](../workspace/autosave-and-conflicts.md) so you can pick a version or merge carefully.
4. When renaming or moving notes, you or your assistant can preview affected links in the terminal with `plinth mv --dry-run old.md new.md` before moving the file.

### Conventions for Clean Documents

- **Save first**: Press `⌘S` before asking an AI tool or batch script to rewrite an open note to minimize conflict prompts.
- **Keep files clean**: Avoid adding tracking markers to `.md` bodies or YAML Front Matter.
- **Leave config folders alone**: Keep automation focused on your note files rather than modifying Plinth's user config directory or existing hidden folders.

## Example Workflows

```sh
# List registered workspaces and open one by name
plinth workspaces
plinth workspaces "Product Docs"

# Jump straight to a specific line from AI or script output
plinth open docs/design.md:88:1

# Preview how many links archiving a note will update
plinth mv --dry-run inbox/draft.md archive/2026-draft.md
```

## Further Reading

- [Command Line & URIs](./command-line.md)
- [Auto Save, Recovery & Conflicts](../workspace/autosave-and-conflicts.md)
- [Export, Cloud Drives & Git](../workspace/export-and-sync.md)
