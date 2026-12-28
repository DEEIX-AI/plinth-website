# Diagrams & Code Blocks

Plinth provides local syntax highlighting for fenced code blocks and a built-in offline **Mermaid** diagram renderer—ideal for technical design docs, API specs, retrospectives, and project schedules.

## Fenced Code Blocks & Syntax Highlighting

Wrap code in triple backticks ```` ``` ```` with a language identifier to enable syntax highlighting:

````markdown
```rust
fn greet(name: &str) -> String {
    format!("Hello, {name}!")
}
```
````

![Code blocks with clear language syntax highlighting and monospace layout in Live Preview](../assets/md-code.png)

Useful details:

- **Protected zones**: Characters like `$`, `*`, `_`, `[[...]]`, and CJK punctuation inside fenced code blocks are never altered by auto-formatting, smart punctuation, or spellcheck.
- **Nested fences**: When documenting Markdown that itself contains ```` ``` ```` code fences, wrap the outer block in four backticks ````` ```` ````` to prevent closing the fence early.
- **Theme-aware colors**: Code block backgrounds and syntax colors automatically follow your active theme's `[syntax]` and `[elements.code_block]` definitions (see [Writing Themes](../developers/custom-themes.md)).
- **Horizontal scrolling for wide code**: Long CLI commands or unwrapped JSON lines scroll horizontally within the code block without breaking the reading column width.

## Offline Mermaid Diagrams

Set a code block's language to `mermaid` and Plinth renders the vector diagram directly on your machine—no network access required, whether editing offline or exporting.

### Flowchart

````markdown
```mermaid
flowchart LR
  A["Local Markdown"] --> B["Plinth Live Preview"]
  B --> C["PDF / HTML / PNG"]
  B --> D["Git / Cloud Sync"]
```
````

### Sequence Diagram

````markdown
```mermaid
sequenceDiagram
  actor Writer
  participant Plinth as Plinth Editor
  participant Disk as Local Disk
  Writer->>Plinth: Type content
  Plinth->>Disk: Atomic write to .md file
  Disk-->>Plinth: Watch external changes
```
````

### State & ER Diagrams

````markdown
```mermaid
stateDiagram-v2
  [*] --> Draft: New note
  Draft --> Reviewing: Review
  Reviewing --> Published: Export / Publish
  Reviewing --> Draft: Revise
```
````

> [!TIP]
> If a node label contains parentheses, colons, or slashes, wrap it in double quotes (for example, `A["Export (PDF/HTML)"]`) to avoid Mermaid parsing errors.

## Editing & Troubleshooting

- Move the cursor into a diagram block to edit the raw Mermaid definition; move it away to refresh the preview immediately.
- Syntax errors never break rendering for the rest of the document—follow the error message to fix missing quotes or keywords and the diagram recovers right away.
- You can also type `/mermaid` in the slash menu to insert a starter template.

## Further Reading

- [Math](./math.md)
- [Markdown Guide](./markdown.md)
- [Export, Cloud Drives & Git](../workspace/export-and-sync.md)
