# Command Line & URIs

If you manage Git repositories, run scripts, or browse project docs in the terminal, you can send folders, exact line positions, or piped standard input straight to Plinth using the `plinth` CLI or `plinth://` links.

## Setting Up the CLI

- **macOS**: Open **Settings → General** and install the `plinth` launcher command. Once installed, you can call it from any terminal.
- **Windows / Linux**: Make sure the directory containing the installed executable is on your `PATH`, or invoke it by full path. When building from source, the binary lives at `target/debug/plinth` or `target/release/plinth`.

Run `plinth --help` or `plinth --version` to verify the command is ready.

## Opening Files, Folders & Standard Input

| Command Example | Description |
| --- | --- |
| `plinth .` | Open the current directory as a workspace in Plinth |
| `plinth notes/draft.md` | Open a specific file (relative or absolute path) |
| `plinth notes/draft.md:42` | Open the file and jump to line 42 (1-based) |
| `plinth notes/draft.md:42:12` | Open the file and jump to line 42, column 12 (1-based) |
| `git diff \| plinth -` | Read text from standard input (stdin) and open it as a temporary view |
| `plinth --wait draft.md` | Open the file and block until that tab is closed |
| `plinth --new-instance .` | Force launch of a separate, fresh application instance and window |
| `plinth -- mv` | Use `--` to escape a filename that matches a subcommand (or run `plinth ./mv`) |

### Using Plinth as Your Git Commit Editor

```sh
export EDITOR="plinth --wait"
```

When launched with `--wait` (`-w`) or stdin (`-`), Plinth enters one-shot temporary mode: it **does not restore the previous session and does not overwrite your saved session state**.

## Workspaces & Safe Move Subcommands

| Subcommand | Description & Notes |
| --- | --- |
| `plinth open notes/draft.md:12:3` | Explicitly open an existing file or directory |
| `plinth workspaces` | List registered workspaces (each line includes active marker `*`, ID, name, and path) |
| `plinth workspaces "My Notes"` | Open a registered workspace by name; pass the workspace ID if names collide |
| `plinth config path` | Print the path to your user `config.json` without modifying any files |
| `plinth mv --dry-run old.md new.md` | **Preview first**: print the move target and count of affected links without touching disk |
| `plinth mv old.md new.md` | Move a single file and update relative Markdown links and `[[WikiLinks]]` across the current directory tree |

### Safety Boundaries of `plinth mv`

- Must be run from the workspace root, with both source and destination paths inside the current directory tree.
- Refuses to overwrite an existing destination file or traverse symlinks.
- Skips files ignored by `.gitignore` and workspace exclude rules; ambiguous short WikiLinks are left untouched conservatively so you can qualify them explicitly if needed.
- Save any open notes before running; if a file changes concurrently during the scan, Plinth reports the skipped rewrite so you can verify and retry.

## The `plinth://` URI Scheme

Open a specific file and cursor position from other apps, bookmarks, scripts, or notes using a URI:

```text
plinth://file/<absolute-path>[:line[:column]]
```

Examples:

- macOS / Linux: `plinth://file/Users/name/Notes/plan.md:24:5`
- Windows: `plinth://file/C:/Notes/plan.md:24`

Paths are percent-decoded as UTF-8, and query strings (`?`) and fragments (`#`) are ignored. Relative paths and invalid encodings are rejected.

## Further Reading

- [Installation & Updates](../getting-started/install.md)
- [Terminal & AI Assistants](./terminal-and-ai.md)
- [Links & WikiLinks](../writing/links.md)
