# 编写配色与排版主题（`theme.toml`）

Plinth 用纯文本 `theme.toml`（清单 v1）声明窗口配色、Markdown 正文排版、语法高亮、渐变背景、随包字体、备选配色与阅读节奏。桌面程序与 `cargo xtask theme check` 共用同一套解析与对比度校验引擎。

完整 Draft 2020-12 Schema 见 [theme-v1.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v1.schema.json)，全量字段、范围与 WCAG 对比度校验门槛见[主题清单与配色 Token 速查](./theme-tokens.md)。

可直接参考的官方示例模板：

- [plinth.ash](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.ash) — 原生 `theme.toml` 独立主题示例
- [plinth.han](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/themes/plinth.han) — 中文排版与备选方案示例
- [warm-paper](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples/plugins/warm-paper) — 打包为可上架商店的扩展包模板（含 `plugin.json`）

## 目录结构与安装位置

纯本地导入只需要主题本身；若要上架扩展商店，在外层加上 `plugin.json`、`README.md` 与 `LICENSE`：

```text
acme.warm-paper/
├── theme.toml      # 必填：主题清单与配色排版
├── cover.webp      # 可选：5:4 预览封面图
└── fonts/          # 可选：随主题打包的 .ttf / .otf / .ttc 字体
```

| 平台 | 本地主题目录 |
| --- | --- |
| **macOS** | `~/Library/Application Support/plinth/themes/` |
| **Windows** | `%APPDATA%\plinth\themes\`（便携版为 `<exe_dir>\data\themes\`） |
| **Linux** | `$XDG_CONFIG_HOME/plinth/themes/`（默认 `~/.config/plinth/themes/`） |

主题目录名必须与 `theme.toml` 中的 `id` 完全一致；`plinth.*` 前缀保留给官方主题（内置 5 套及随仓示例 `plinth.han`、`plinth.ash`）。

## 单模式与自适应双模式

顶层必填 `schema_version = 1`、`id`、`name`、SemVer `version` 和 `color_scheme`（`"light"` / `"dark"` / `"auto"`）；`author` 与 `description` 可选。

- **`light` 或 `dark`**：在顶层直接写 `[palette]`。
- **`auto`（自适应双模式）**：分别写 `[light.palette]` 与 `[dark.palette]`，**不要**再写顶层 `[palette]`。

```toml
schema_version = 1
id = "acme.editorial"
name = "Editorial"
version = "1.0.0"
color_scheme = "auto"

[light.palette]
frame = "#f4f1ea"
card = "#fcfaf5"
text = "#24211c"
text_muted = "#6e675d"
accent = "#375a7f"
selection = "#d8e5f2"

[dark.palette]
frame = "#121316"
card = "#1a1b20"
text = "#eae8e2"
text_muted = "#9b978e"
accent = "#81a8d6"
selection = "#28384d"

[typography]
body_latin_font = ["Inter", "sans-serif"]
body_cjk_font = ["PingFang SC", "Noto Sans CJK SC", "sans-serif"]
heading_font = ["Noto Serif CJK SC", "Georgia", "serif"]
mono_font = ["JetBrains Mono", "monospace"]
font_size = 16
line_height = 1.65
paragraph_gap = 0.6     # 单位：em（合法范围 0.3–2.5）
content_width = 740     # 逻辑像素
```

每个 `[palette]` 表必填 `frame`、`card`、`text`、`text_muted`、`accent`，其余界面色由引擎自动推导。颜色支持 `#RRGGBB`、`#RRGGBBAA` 与 `rgba(r, g, b, a)`，也支持引用当前变体的语义令牌：`$frame`、`$card`、`$popup`、`$text`、`$text_muted`、`$text_dim`、`$accent`、`$accent_fill`、`$border`。

## `[chrome]`、`[syntax]` 与交互色覆盖

- **`[chrome]`**：覆盖细粒度窗口颜色，如 `top_bar_bg`、`sidebar_bg`、`editor_bg`、`status_bar_bg`、`group_bg`、`group_border`、`separator`、`control_bg`、`control_border`、`tree_selected_bg`、`tree_selected_text`。
- **`[syntax]` / `ansi`**：覆盖代码高亮配色以及 16 色终端 ANSI 数组（黑、红、绿、黄、蓝、品红、青、白，再按同序给出 8 个亮色）。
- **自动交互色推导**：主按钮基于实际 `accent_fill` 在 OKLCH 色阶取悬停/按下档位；中性控件在各自底板上合成悬停层（低于 `1.08∶1` 时自动增强辨识度）；可用控件目标文字对比度为 `4.5∶1`。如想定制悬停态，可在变体内显式覆写：

```toml
[light.chrome]
tab_hover = "#316BC51C"
sidebar_hover = "#316BC525"

[dark.chrome]
tree_selected_bg = "#344965"
tree_selected_text = "#f2f6fb"
```

## `[elements]` 文档元素与 `[layout]` 窗口布局

```toml
[layout]
surface_inset = 8           # 编辑卡片距窗口边缘（0–32）
surface_radius = 8          # 编辑卡片圆角（0–32）
surface_gap = 8             # 编辑卡片距侧栏（0–32）
sidebar_inset = 8           # 侧栏内收（0–32）
sidebar_radius = 12         # 侧栏圆角（0–32）
tabs_inside = true          # 标签置于编辑卡片内
tree_icons = true           # 文件树显示图标
tree_radius = 8             # 选中行圆角（0–20）
tree_selection_inset = 8    # 选中条左右留白（0–32）
tree_selection_shadow = false
tree_row_height = 34        # 文件树行高（24–48）
page_padding = 48           # 文稿单侧内边距（0–100）

[elements.headings]
align = "left"

[elements.h1]
scale = 1.9
weight = 700
rule = "below"              # none | below | double | left_bar

[elements.table]
style = "horizontal"        # grid | horizontal | striped | grid_striped
frame = true
padding_y = 0.5             # em（0–2）

[elements.list]
bullet = "twin"             # disc | dash | square | twin

[elements.link]
external_icon = false
```

## 渐变背景、命名色、备选配色与阅读节奏

```toml
[light.palette.backdrop]
stops = ["#f1deed", "#f9e5e3", "#ffecd4"]
angle = 155
middle = 0.58
glow = "#e7dff4"
reach = 0.65

[light.palette.inks]
heading = "#34323b"
bar = "#d6bfe2"

[elements.headings]
color = "$ink.heading"

[elements.blockquote]
bar_color = "$ink.bar"

[[rhythms]]
id = "compact"
name = "Compact"
name_zh = "紧凑"
line_height = 1.5
paragraph_gap = 0.52
content_width = 792
```

- `palette.inks` 最多定义 64 个自定义命名色（供 `$ink.<键名>` 引用），每个使用该规则的明暗变体与配色都须定义对应键。
- `[[colorways]]` 可为同一主题提供多组完整配色；顶层 `default_colorway_name` / `default_colorway_name_zh` 为默认配色命名。
- `[[rhythms]]` 每组最多 8 个备选项（`line_height` 范围 `1.1–2.4`，`paragraph_gap` 范围 `0.3–2.5`，`content_width` 可选范围 `480–1600`）。
- `style_preset` 可选顶层风格预设（`"editorial"` / `"technical"` / `"academic"` / `"compact"` / `"modern"` / `"minimal"`）；`[[option_groups]]` 最多声明 8 组可选样式叠加层（每组支持开关 `default_enabled` 或最多 8 项 `choices`，可按需覆写 `layout`、`typography`、`elements`、`syntax`）。
- `[[fonts]]` 可声明随包 `.ttf` / `.otf` / `.ttc` 字体（`family`、`src`、可选 `weight`、`style`、`license`）；缺字时自动回退至后续候选与系统字体。

## 常见报错排查

| 报错 / 现象 | 常见原因与修复方式 |
| --- | --- |
| `paragraph_gap` 校验失败 | 单位是 `em`（`0.3–2.5`），不要写成 `12`（px） |
| `auto` 主题解析错误 | 顶层写了 `[palette]`——请改写为 `[light.palette]` 与 `[dark.palette]` |
| `$ink.xxx` 未定义 | 某个明暗变体或 `[[colorways]]` 漏定义了同名 `inks` 键 |
| 商店没有生成预览图 | 确保 `[palette]`（或双模式的变体）包含纯 RGB 六位十六进制的 `frame`、`card`、`text`、`text_muted`、`accent`、`selection` |
| 修改主题后报错但界面没崩 | Plinth 会继续保留最近一次有效的已加载版本，并在状态栏提示；修好语法后重载即可 |

## 校验命令

```sh
# 免编译基础校验与打包（推荐）
python3 scripts/check.py /path/to/acme.editorial --pack /path/to/editorial.zip

# 完整 WCAG 对比度诊断（需要 Plinth 源码仓库）
cargo xtask theme check /path/to/acme.editorial --json
```

## 延伸阅读

- [主题清单与配色 Token 速查（theme.toml）](./theme-tokens.md)
- [主题扩展与 Winc 配色（themes）](./contributes/themes.md)
- [校验、打包与上架商店](./publishing.md)
- [外观、主题与字体排版（用户向）](../customization/themes-and-typography.md)
