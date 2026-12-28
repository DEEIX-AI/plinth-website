---
title: Przegląd składni
tags:
  - kod
  - składnia
---

# Przegląd składni

Porównaj pięć popularnych języków obok siebie. Przełączaj tryb jasny i ciemny, aby ocenić komentarze, słowa kluczowe, ciągi znaków, typy i liczby.

## Rust

```rust
use std::collections::BTreeMap;

/// Łączy nadpisania z paletą bazową bez utraty nieokreślonych tokenów.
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
    note: "Uwaga",
    tip: "Wskazówka",
    important: "Ważne",
    warning: "Ostrzeżenie",
    caution: "Ostrożnie",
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

# Sprawdź lokalne manifesty motywów i wypisz podsumowanie kontrastu
for file in themes/*/theme.toml; do
  echo "Sprawdzanie $file ..."
  plinth theme check "$file"
done
```
