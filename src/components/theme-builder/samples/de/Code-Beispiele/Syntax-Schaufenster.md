---
title: Syntax-Schaufenster
tags:
  - code
  - syntax
---

# Syntax-Schaufenster

Prüfe fünf gängige Sprachen nebeneinander. Wechsle zwischen hellem und dunklem Modus, um Kommentare, Schlüsselwörter, Zeichenketten, Typen und Zahlen gegenzuprüfen.

## Rust

```rust
use std::collections::BTreeMap;

/// Theme-Überschreibungen über eine Basispalette legen, ohne offene Tokens zu verwerfen.
pub fn merge_tokens(
    base: &BTreeMap<String, String>,
    overrides: &BTreeMap<String, String>,
) -> BTreeMap<String, String> {
    let mut out = base.clone();
    for (key, value) in overrides {
        if !value.trim().is_empty() {
            out.insert(key.clone(), value.trim().to_owned());
        }
    }
    out
}
```

## TypeScript

```typescript
const ALERT_LEVELS = ["note", "tip", "important", "warning", "caution"] as const;
type AlertLevel = (typeof ALERT_LEVELS)[number];

export function formatAlertLabel(level: AlertLevel): string {
  const map: Record<AlertLevel, string> = {
    note: "Hinweis",
    tip: "Tipp",
    important: "Wichtig",
    warning: "Warnung",
    caution: "Achtung",
  };
  return map[level];
}
```

## CSS

```css
:root {
  --surface-frame: #f4f5f7;
  --surface-card: #ffffff;
  --ink-primary: #1f2329;
  --accent: #335cff;
}

.editor-card {
  max-width: 680px;
  background: var(--surface-card);
  color: var(--ink-primary);
  border-radius: 6px;
}
```

## SQL

```sql
SELECT theme_id, mode, ROUND(body_contrast, 2) AS ratio
FROM theme_audits
WHERE body_contrast >= 4.5
  AND alerts_distinct = TRUE
ORDER BY body_contrast DESC
LIMIT 10;
```

## Bash

```bash
#!/usr/bin/env bash
set -euo pipefail

# Lokale Theme-Dateien prüfen und Kontrastwerte ausgeben
for file in themes/*/theme.toml; do
  echo "Prüfe $file ..."
  plinth theme check "$file"
done
```
