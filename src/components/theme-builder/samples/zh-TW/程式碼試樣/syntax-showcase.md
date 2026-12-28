---
title: 程式碼語法展示
tags:
  - 程式碼
  - 語法
---

# 程式碼語法展示

並列檢視五種常見語言的語法高亮。切換淺色與深色模式，確認註解、關鍵字、字串、型別與數字之間的視覺平衡。

## Rust

```rust
use std::collections::BTreeMap;

/// 將主題覆寫套用至基礎色票，保留未指定的 Token。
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
    note: "說明",
    tip: "技巧",
    important: "重要",
    warning: "警告",
    caution: "危險",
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

# 驗證本機主題清單並輸出對比度摘要
for file in themes/*/theme.toml; do
  echo "Checking $file ..."
  plinth theme check "$file"
done
```
