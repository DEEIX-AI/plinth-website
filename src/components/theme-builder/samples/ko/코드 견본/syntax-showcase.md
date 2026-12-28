---
title: 코드 구문 쇼케이스
tags:
  - 코드
  - 구문
---

# 코드 구문 쇼케이스

자주 쓰는 다섯 언어의 구문 강조를 나란히 확인하세요. 라이트/다크 모드를 전환해 주석, 키워드, 문자열, 타입, 숫자의 균형을 점검합니다.

## Rust

```rust
use std::collections::BTreeMap;

/// 지정하지 않은 토큰은 유지하면서 테마 덮어쓰기를 병합합니다.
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
    note: "노트",
    tip: "팁",
    important: "중요",
    warning: "경고",
    caution: "주의",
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

# 로컬 테마 매니페스트를 검사하고 대비 요약을 출력
for file in themes/*/theme.toml; do
  echo "Checking $file ..."
  plinth theme check "$file"
done
```
