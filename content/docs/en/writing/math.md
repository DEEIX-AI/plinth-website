# Math

Plinth includes **fully offline** LaTeX math rendering — no CDN fonts or external scripts required. Whether you are writing inline variables, fractions and matrices, or long derivations, equations render cleanly as you type.

## Inline & Block Equations

### Inline Math

Wrap short expressions in single dollar signs `$...$` (avoid extra spaces immediately inside the opening or closing `$`):

```markdown
Mass-energy equivalence is $E = mc^2$, and Euler's identity is $e^{i\pi} + 1 = 0$.
```

### Block Math

Wrap standalone equations in double dollar signs `$$` for multi-line aligned derivations, integrals, summations, and matrices:

```markdown
$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$
```

You can also type `/math` in the slash menu to insert a math block skeleton.

## In-Place Editing & Cursor Switching

- **Edit on focus**: Move your cursor into a rendered equation to reveal its raw LaTeX source. Move away and it re-renders immediately.
- **Inspect in Source Mode**: Press `⌘/` to view raw Markdown and verify `$` delimiters across the entire document.
- **Works inside tables and blockquotes**: Inline equations render normally inside table cells, list items, and callouts.

## Common LaTeX Cheatsheet

| Category | LaTeX Example | Meaning |
| --- | --- | --- |
| Subscripts & superscripts | `x_i^2` | $x_i^2$ |
| Fractions | `\frac{a+b}{c-d}` | Stacked fraction |
| Roots | `\sqrt[n]{x}` | $n$-th root |
| Sums / integrals | `\sum_{i=1}^{n} i` / `\int_0^1 f(x)\,dx` | Summation and definite integral |
| Matrices | `\begin{pmatrix} a & b \\ c & d \end{pmatrix}` | Parenthesized matrix |
| Aligned equations | `\begin{aligned} a &= b + c \\ &= d \end{aligned}` | Multi-line alignment on `=` |
| Greek letters | `\alpha, \beta, \gamma, \Delta, \Omega` | Common lowercase & uppercase letters |

## Protecting Literal Dollar Signs (`$`)

When writing prices or shell variables (for example, `price \$100` or `echo $HOME`):

- Escape literal dollar signs with a backslash: `\$`.
- Put shell variables or commands inside inline code (`` `$HOME` ``) or fenced code blocks — Plinth skips code spans so they are never misparsed as math.

## Export Fidelity

When exporting to **PDF**, **single-file HTML**, or **long PNG**, all math equations render offline alongside the body text with crisp vector or high-resolution output.

## Further Reading

- [Markdown Guide](./markdown.md)
- [Diagrams & Code Blocks](./diagrams-and-code.md)
- [Export, Cloud Drives & Git](../workspace/export-and-sync.md)
