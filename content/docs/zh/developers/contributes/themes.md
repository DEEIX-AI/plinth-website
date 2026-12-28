# 主题扩展（`themes`）

`contributes.themes` 可以把 **Plinth 原生 `theme.toml`**（清单 v1）或 **JSON / JSONC 配色文件**加入「设置 → 外观」的主题选择器；`contributes.styleOverlays` 可将声明式样式覆盖层 TOML 文件叠加在当前主题之上。

## 主题格式对比

| 格式 | 文件示例 | 适用场景 |
| --- | --- | --- |
| **Plinth `theme.toml` v1（推荐）** | `theme.toml` | 可完整控制窗口配色、正文排版、标题装饰、表格、列表、渐变背景、命名色、备选配色、阅读节奏与随包字体 |
| **JSON 配色文件** | `lake.json` | 轻量配色定义（支持 `#RGB`、`#RGBA`、`#RRGGBB`、`#RRGGBBAA`） |
| **样式覆盖层（`styleOverlays`）** | `dense.toml` | 可叠加在任意主题之上的排版与样式微调 |

## 1. 在 `plugin.json` 中声明

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "example.warm-paper",
  "name": "Warm Paper",
  "version": "1.0.0",
  "contributes": {
    "themes": ["theme.toml"]
  }
}
```

可以在同一个扩展包内声明多个主题文件（例如浅色版与深色版），或与 `styleOverlays`、`iconThemes` 组合打包。

## 2. 稳定的主题标识规则

扩展提供的主题标识由**扩展包 ID 与主题文件相对路径**共同生成：

- 修改主题显示名称、微调色值或升级版本号时，**主题 ID 保持不变**，用户已有选择不会失效。
- 请避免在发布后随意重命名包内的主题文件路径，否则用户需要重新选择该主题。

## 3. JSON 配色文件的映射规则

- 支持 `#RGB`、`#RGBA`、`#RRGGBB` 与 `#RRGGBBAA`。
- 基础色分别采用 Plinth 的浅色/深色基底；无法直接映射的令牌会在 `cargo xtask plugin check` 报告中提示，不会阻断加载。
- 发行 ZIP 内的 JSON 文件建议保持为严格 JSON（无注释、无尾随逗号）。

## 4. 商店主题卡片预览（`themePreview`）

为了让你的主题扩展在商店「发现扩展」中直接呈现直观的色卡预览，请在主题清单中提供以下六个纯 RGB 六位十六进制色值：

- `frame`（窗口背景框架）
- `card`（正文纸面卡片）
- `text`（主正文文字）
- `text_muted` / `textMuted`（弱化文字）
- `accent`（强调色）
- `selection`（选中底色）

`scripts/catalog.py` 构建目录时会自动识别这六个色值并写入 `index.json` 的 `themePreview` 字段。

## 延伸阅读

- **可直接参考的官方示例**：[warm-paper 主题扩展包](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/plugins/warm-paper) · [plinth.ash](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.ash) · [plinth.han](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.han)
- [主题清单与配色 Token 速查（theme.toml）](../theme-tokens.md) — 全量字段与 WCAG 校验门槛
- [编写配色与排版主题（theme.toml）](../custom-themes.md) — 入门指南与示例
- [快速上手：开发第一个扩展](../quick-start.md)
- [校验、打包与上架商店](../publishing.md)
