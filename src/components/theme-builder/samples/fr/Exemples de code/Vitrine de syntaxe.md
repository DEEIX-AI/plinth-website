---
title: Vitrine de syntaxe
tags:
  - code
  - syntaxe
---

# Vitrine de syntaxe

Comparez cinq langages courants côte à côte. Alternez clair et sombre pour vérifier le contraste des commentaires, mots-clés, chaînes, types et nombres.

## Rust

```rust
use std::collections::BTreeMap;

/// Fusionne des surcharges sur une palette de base sans effacer les jetons absents.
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
    note: "Note",
    tip: "Astuce",
    important: "Important",
    warning: "Avertissement",
    caution: "Attention",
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

# Valider les manifestes locaux et afficher le résumé de contraste
for file in themes/*/theme.toml; do
  echo "Vérification de $file ..."
  plinth theme check "$file"
done
```
