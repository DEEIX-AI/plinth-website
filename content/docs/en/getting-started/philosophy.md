# Core Philosophy & File Safety

Plinth is built around a simple principle: **everything you write should always belong to you and remain fully usable without Plinth.**

## Local-First & Zero Lock-In

- **Plain folders are workspaces**: Plinth never puts your notes inside SQLite, a proprietary binary bundle, or a cloud database. Every directory and file you see is a real folder and plain-text `.md` file on your OS filesystem.
- **No account required**: Download and start writing offline immediately. All core features—Live Preview, full-text search, LaTeX math, Mermaid diagrams, PDF / HTML / PNG export, local themes, and offline extensions—work completely without a network connection.
- **Switch editors anytime**: You can open the same folder side by side in VS Code, Obsidian, Typora, Vim, or Git CLI. If you ever stop using Plinth, your notes, relative image paths, and YAML properties remain completely intact and readable.

## Safe Writing & Data-Loss Protection

To protect your drafts against power loss, crashes, or concurrent edits from external tools, Plinth uses layered safety mechanisms:

| Mechanism | When It Triggers | What It Does |
| --- | --- | --- |
| **Auto Save** | By default, Plinth saves 15 seconds after you stop typing | Enable **Save on Switch** separately to save before switching files. Save manually if both are off. |
| **Atomic Writes** | On every file save | Writes and verifies a temporary file in the same directory before atomically replacing the target, preventing truncated or empty files on crash |
| **Hot Exit** | When closing a window or quitting unexpectedly | Preserves unsaved drafts in a private local state directory and restores them automatically on next launch |
| **Crash Draft Recovery** | On restart after an unexpected exit | Detects and restores unflushed edits; warns about conflicts before saving if the file changed on disk in the meantime |
| **External Conflict Detection** | On save or when filesystem changes are detected | Uses content hashing to spot concurrent edits (even when size and mtime match) and offers a diff view instead of silently overwriting |

For detailed configuration and conflict resolution steps, see [Auto Save, Recovery & Conflicts](../workspace/autosave-and-conflicts.md).

## Moving Files & Reference Safety

Reorganizing folders often breaks image embeds and internal links. When you rename a file, drag it to another folder, or run `plinth mv`, Plinth:

- Updates **relative Markdown links**, **reference-style links**, and **`[[WikiLinks]]`** across the workspace.
- Skips ambiguous short links like `[[Note]]` conservatively instead of guessing blindly, and expands relative paths when needed.
- Respects `.gitignore` and `files.exclude` so build outputs and dependency folders are never touched.
- When cleaning up unused images, scans only the configured attachment scope and sends unreferenced files to the **system Trash / Recycle Bin** rather than permanently deleting them.

## Where do workspace settings live?

Global preferences live in your user configuration. Folder-specific settings such as the attachment directory live in `.plinth/config.json`. To reset an override, back up the file and remove that field. Keep the other hidden files intact. See [Where are my notes and settings?](../workspace/data-and-backups.md).

## Network Access & Privacy Boundaries

Plinth's default network behavior is minimal and transparent:

- **Automatic update checks**: Can be turned off entirely in Settings or via `"update": { "autoCheck": false }`.
- **Remote images** are blocked by default. Your existing `markdown.remoteImages` preference is preserved. If enabled, the preview contacts the image host.
- **Online fonts & extension registry**: Contacted only when you explicitly open the online font catalog, Extensions marketplace, or language pack installer.
- **Zero tracking metadata**: Plinth never injects tracking tags or hidden metadata into your `.md` files or YAML Front Matter.

## Further Reading

- [Auto Save, Recovery & Conflicts](../workspace/autosave-and-conflicts.md)
- [Settings & Config Files](../customization/settings-and-config.md)
- [Permissions & Security](../developers/permissions-and-security.md)
