---
title: Color & Dark Mode Checklist
tags:
  - color
  - dark-mode
  - checklist
---

# Color & Dark Mode Checklist

After drafting a new palette, run through these checks before exporting:

## Surface Hierarchy

- [x] `palette.frame` and `palette.card` have a subtle lightness step separating chrome from paper
- [x] `palette.text` clears WCAG `AA` contrast comfortably on `palette.card`
- [ ] `palette.text_muted` and `palette.text_dim` stay legible in dim lighting
- [ ] `palette.popup` separates cleanly from the underlying editor card

## Accents & Semantics

- [x] `palette.accent` highlights links, active tabs, and the caret without shouting
- [ ] `palette.selection` is obvious at a glance while keeping selected text readable
- [ ] All five callouts (Note, Tip, Important, Warning, Caution) read distinctly in light and dark modes
- [ ] Git status colors (modified, added, deleted, conflict) are clear in the file tree

## Code & Syntax

- [ ] Comments step back gracefully without fading into the background
- [ ] Keywords, strings, types, and numbers feel balanced without neon glare
- [ ] Open [[Syntax Showcase]] in `Split` and `Code` modes to double-check token balance

Once every box looks right, click **Export** in the top-right corner to save your `theme.toml` bundle.
