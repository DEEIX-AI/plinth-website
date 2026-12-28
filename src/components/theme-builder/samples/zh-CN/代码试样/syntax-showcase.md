---
title: 多语言语法高亮试样
tags:
  - 代码
  - 语法高亮
---

# 多语言语法高亮试样

集中查看五种常用语言在当前主题下的色彩平衡。建议切换「明 / 暗」模式对比注释、关键字、字符串与数字的清晰度。

## Rust

```rust
use std::collections::BTreeMap;

/// 按键名合并主题覆盖项，保留未指定的默认配置项。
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

export function formatAlertLabel(level: AlertLevel, zh: boolean): string {
  const map: Record<AlertLevel, string> = {
    note: zh ? "说明" : "Note",
    tip: zh ? "技巧" : "Tip",
    important: zh ? "重要" : "Important",
    warning: zh ? "警告" : "Warning",
    caution: zh ? "危险" : "Caution",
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

# 检查本地主题清单并打印对比度报告
for file in themes/*/theme.toml; do
  echo "Checking $file ..."
  plinth theme check "$file"
done
```
