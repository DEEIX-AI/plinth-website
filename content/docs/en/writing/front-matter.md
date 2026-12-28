# Front Matter

YAML metadata enclosed by a pair of `---` lines at the very top of a Markdown file is called **Front Matter**. It is commonly used to store titles, dates, tags, aliases, or static-site configuration fields.

## Basic Syntax Example

```yaml
---
title: Plinth Writing Workflow
date: 2026-12-21
tags:
  - markdown
  - workflow
aliases:
  - writing-flow
draft: false
---
```

## How the Properties Panel Works

In Live Preview, Plinth renders YAML Front Matter as a structured properties panel at the top of the document, **collapsed by default** so your prose stays uncluttered:

- Click the panel header to expand, inspect, or edit individual fields.
- Editing fields preserves existing key order and unrelated formatting to avoid noisy Git diffs.
- Switch to Source Mode (`⌘/`) to edit the raw YAML text directly.

![YAML Front Matter panel at the top of the document displaying metadata as clean key-value pairs](../assets/md-yaml.png)

## Protection & Compatibility Rules

- **No automatic rewriting**: YAML Front Matter is a protected zone. CJK auto-spacing, smart quotes, smart dashes, auto-pairing, and English spellcheck all skip it automatically.
- **No tracking fields added**: Plinth never injects proprietary properties or tracking metadata into your YAML Front Matter.
- **Compatible with Obsidian, Hugo, Jekyll, and Astro**: Existing `tags`, `aliases`, `categories`, `description`, and custom nested objects are preserved as-is.

## Keeping or Stripping Front Matter on Export

When exporting plain Markdown to platforms that do not support YAML headers (such as newsletters, blogging platforms, or email), turn off **Keep YAML Front Matter** in **Settings → Export** (`export.markdownFrontMatter: false`). This strips the leading `---` metadata block from the exported copy without touching the original file on disk.

## Common Issues

- **Top dashes render as a horizontal rule**: YAML Front Matter must begin with `---` at **line 1, column 1**, with no blank lines above it.
- **Strings containing colons or hashes fail to parse**: Wrap values containing `: ` or `#` in double quotes (for example, `title: "Notes: Part 1"`).

## Further Reading

- [Markdown Guide](./markdown.md)
- [Migrating from Obsidian or Typora](../getting-started/migrating.md)
- [Export, Cloud Drives & Git](../workspace/export-and-sync.md)
