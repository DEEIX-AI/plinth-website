# 主题清单与配色 Token 速查（`theme.toml`）

本文按 `crates/plinth-theme` 源码逐项整理 Plinth `theme.toml`（清单 v1）的全部字段、合法范围、默认值、语义颜色引用以及 WCAG 对比度校验门槛。编写入门与完整示例见[编写配色与排版主题](./custom-themes.md)。

完整 Draft 2020-12 Schema 见 [theme-v1.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v1.schema.json)。

## 1. 顶层元信息与结构

顶层清单禁止未声明的未知字段（`deny_unknown_fields`）。

| 字段 | 必填 | 类型 / 约束 | 说明 |
| --- | :---: | --- | --- |
| `schema_version` | **是** | 整数（固定为 `1`） | 清单格式版本 |
| `id` | **是** | 小写点分 ID（≤ 64 字符） | 须含 `.`，每段首字符为 `[a-z0-9]`，后续允许 `[a-z0-9-]`；须与主题目录名一致；`plinth.*` 官方保留（示例 `plinth.han`、`plinth.ash` 例外） |
| `name` | **是** | 字符串（1–128 字符） | 主题显示名；禁止控制字符与双向控制字符 |
| `version` | **是** | SemVer 字符串 | 须符合严格语义化版本（如 `1.0.0`） |
| `author` | 否 | 字符串（≤ 128 字符） | 作者名 |
| `description` | 否 | 字符串（≤ 512 字符） | 简短描述；缺省时会触发诊断建议警告 |
| `color_scheme` | **是** | `"light"` \| `"dark"` \| `"auto"` | `"light"` / `"dark"` 须在顶层提供 `[palette]`；`"auto"` 须分别提供 `[light.palette]` 与 `[dark.palette]` 且不能在顶层写 `palette`、`chrome`、`syntax` 或 `ansi` |
| `default_colorway_name` | 否 | 字符串（1–48 字符） | 仅当声明了 `[[colorways]]` 时使用，为默认配色命名 |
| `default_colorway_name_zh` | 否 | 字符串（1–48 字符） | 默认配色的简体中文名；须同时提供 `default_colorway_name` |
| `style_preset` | 否 | 枚举 | `"editorial"` \| `"technical"` \| `"academic"` \| `"compact"` \| `"modern"` \| `"minimal"` |
| `option_groups` | 否 | 表数组（≤ 8 组） | 可选样式叠加层；每组支持开关（`default_enabled`）或最多 8 项 `choices`，可覆写 `style_preset`、`layout`、`typography`、`elements` 与 `syntax` |

## 2. 颜色格式与语义引用

所有颜色字段支持以下字面量格式：

- `#RRGGBB`（6 位不透明十六进制 RGB）
- `#RRGGBBAA`（8 位含透明度十六进制 RGBA）
- `rgba(r, g, b, a)`（`r/g/b` 为 `0–255` 整数，`a` 为 `0–1` 小数）

在 `[chrome]`、`[syntax]` 与 `[elements.*]`（以及对应 `light`/`dark` 变体表）中，还支持引用当前变体的语义令牌：

| 令牌 | 指向颜色 |
| --- | --- |
| `$frame` | 窗口框架底色 |
| `$card` | 正文纸面卡片底色 |
| `$popup` | 弹出菜单与浮层底色（未设置时回退 `$card`） |
| `$text` | 主正文文字色 |
| `$text_muted` | 弱化辅助文字色 |
| `$text_dim` | 更浅的提示与占位文字色（未设置时按 `text` 与 `card` 混合推导） |
| `$accent` | 主题强调色 |
| `$accent_fill` | 主按钮与强调实心填充色（自动保证白字对比度 ≥ `4.5:1`） |
| `$border` | 当前变体的边框色 |
| `$ink.<name>` | `[palette.inks]` 中定义的自定义命名油墨色 |

> [!NOTE]
> `palette.inks` 最多定义 **64** 项，键名须为 1–32 个小写字母、数字或下划线（`[a-z0-9_]`）。若某个共享 `[elements.*]` 引用了 `$ink.<name>`，则该主题的每一个明暗变体与 `[[colorways]]` 都必须定义同名键。

## 3. `[palette]`（或 `[light.palette]` / `[dark.palette]`）

| 字段 | 必填 | 类型 / 约束 | 默认 / 推导规则 | 说明 |
| --- | :---: | --- | --- | --- |
| `frame` | **是** | 颜色字面量 | — | 窗口外框与背景底板 |
| `card` | **是** | 颜色字面量 | — | 正文编辑卡片背景 |
| `text` | **是** | 颜色字面量 | — | 主正文文字色 |
| `text_muted` | **是** | 颜色字面量 | — | 侧栏、次要标签、说明文字 |
| `accent` | **是** | 颜色字面量 | — | 强调色（链接、激活态等） |
| `popup` | 否 | 颜色字面量 | 同 `card` | 弹窗、命令面板、下拉菜单背景 |
| `text_dim` | 否 | 颜色字面量 | `mix(text, card, 0.52)` | 更弱的占位符与禁用文字 |
| `accent_fill` | 否 | 颜色字面量 | 从 `accent` 推导至满足 `4.5:1` | 主按钮实心底色 |
| `selection` | 否 | 颜色字面量 | `accent` 24% 透明度 | 编辑器选区高亮背景 |
| `error` | 否 | 颜色字面量 | 内置日/夜预设 | 错误提示与危险操作色 |
| `warning` | 否 | 颜色字面量 | 内置日/夜预设 | 警告提示色 |
| `tinted_tab` | 否 | 布尔值 | `true` | 当前标签是否带微弱强调色底调 |
| `gutter` | 否 | `[颜色, 颜色]` | `[text_dim, text_muted]` | 行号槽非当前行 / 当前行颜色 |
| `git` | 否 | `[颜色 × 4]` | 内置日/夜预设 | 依次为：修改、新增、删除、冲突 |
| `inks` | 否 | 键值对（≤ 64） | 空 | 命名油墨色表，供 `$ink.<name>` 引用 |
| `backdrop` | 否 | 子表 | 无 | 横跨工作区的三色线性渐变背景 |

> [!TIP]
> 若想让扩展目录自动生成商店卡片预览（`themePreview`），请在 `[palette]`（或双模式变体）中同时提供纯 6 位十六进制 RGB 的 `frame`、`card`、`text`、`text_muted`、`accent`、`selection`。

### `[palette.backdrop]` 渐变背景子表

| 字段 | 必填 | 范围 / 类型 | 默认值 | 说明 |
| --- | :---: | --- | --- | --- |
| `stops` | **是** | `[颜色, 颜色, 颜色]` | — | 起点、中间、终点三色（必须是不透明色，`a = 1.0`） |
| `angle` | 否 | `0.0–360.0` | `180.0` | 从正上方顺时针旋转的角度 |
| `middle` | 否 | `0.01–0.99` | `0.5` | 中间色标位置 |
| `glow` | 否 | 颜色字面量 | 无 | 左上角向外渐隐的径向柔光色 |
| `reach` | 否 | `0.01–1.0` | `1.0` | 径向柔光衰减到零的距离比例 |

## 4. `[chrome]` 界面与交互色覆盖

`[chrome]`（或 `[light.chrome]` / `[dark.chrome]`）中所有键均为可选，接受颜色字面量或语义引用（含 `$ink.<name>`）。

### 容器、表面与边框

| 键名 | 作用位置 |
| --- | --- |
| `top_bar_bg` | 顶部标题栏 / 标签栏底色 |
| `sidebar_bg` | 左侧边栏独立底色（设置后启用独立侧栏底板） |
| `editor_bg` | 编辑区实际纸面底色 |
| `status_bar_bg` | 底部状态栏底色 |
| `tab_fill` | 活动标签页填充色 |
| `tab_divider` | 标签页分隔线 |
| `group_bg` | 分组卡片 / 代码块等次级容器底色 |
| `group_border` | 分组卡片边框 |
| `separator` | 区域分隔线 |
| `control_bg` | 输入框、按钮等控件背景 |
| `control_border` | 控件边框 |
| `border` | 通用边框 |
| `popup_border` | 弹层与下拉菜单边框 |
| `shadow` | 浮层阴影颜色 |
| `scrim` | 模态遮罩颜色 |

### 交互状态、控件与选中态

| 键名 | 作用位置 |
| --- | --- |
| `hover` | 通用悬停涂层 |
| `hover_text` | 通用悬停文字色 |
| `text_on_accent` | 实心强调按钮与选中徽标上的文字色 |
| `primary_hover` | 主操作按钮悬停填色 |
| `primary_pressed` | 主操作按钮按下填色 |
| `tab_hover` | 标签页悬停填色 |
| `sidebar_hover` | 侧栏文件行悬停填色 |
| `selected` | 通用选中态背景 |
| `tree_selected_bg` | 文件树当前文档选中条背景 |
| `tree_selected_text` | 文件树当前文档选中条文字色 |
| `selected_inactive` | 失焦态选中背景 |
| `selected_unfocused` | 窗口未聚焦时的选中背景 |
| `switch_off` | 开关关闭态轨道色 |
| `switch_knob` | 开关滑块色 |
| `folder` | 文件夹图标着色 |

### 编辑区指示与滚动条

| 键名 | 作用位置 |
| --- | --- |
| `current_line` | 源码模式当前行高亮 |
| `indent_guide` | 缩进参考线 |
| `indent_guide_active` | 当前作用域缩进参考线 |
| `match_brace` | 匹配括号高亮 |
| `search_match` | 搜索命中项背景 |
| `search_current` | 当前搜索命中项背景 |
| `caret` | 输入光标颜色 |
| `scrollbar` | 滚动条滑块 |
| `scrollbar_active` | 滚动条悬停 / 拖拽态 |

> [!NOTE]
> 未覆盖的按钮悬停 / 按下状态会基于实际 `accent_fill` 的 OKLCH 色阶自动生成；若悬停层与底板对比度低于 `1.08:1` 或控件文字低于 `4.5:1`，引擎会自动微调以保障可读性。

## 5. `[syntax]` 与 `ansi`

`[syntax]`（或 `[light.syntax]` / `[dark.syntax]`）包含 21 个词法键，既可写为颜色字面量 / 语义引用，也可写为 `{ color, bold, italic }` 对象：

`text`、`keyword`、`builtin`、`string`、`number`、`comment`、`function`、`decorator`、`property`、`type`、`variable`、`tag`、`attribute`、`escape`、`heading`、`emphasis`、`strong`、`link`、`inserted`、`deleted`、`warning`

`ansi` 为固定 **16 色数组**（颜色字面量，不支持语义引用）：

- `0–7`：黑、红、绿、黄、蓝、品红、青、白（常规色）
- `8–15`：黑、红、绿、黄、蓝、品红、青、白（高亮色）

## 6. `[typography]` 与 `[[fonts]]`

### `[typography]`

字体列表字段支持**单个字符串**或**字符串数组**（最多 16 项；名称 ≤ 128 字符，禁止 `<` `>` `"` `\` `;` `{` `}` 与控制字符）。

| 字段 | 类型 / 合法范围 | 说明 |
| --- | --- | --- |
| `ui_font` / `ui_latin_font` / `ui_cjk_font` | 字体名或数组 | 界面字体（`*_latin_font` 优先于通用字段） |
| `body_font` / `body_latin_font` / `body_cjk_font` | 字体名或数组 | 正文字体 |
| `heading_font` / `heading_latin_font` / `heading_cjk_font` | 字体名或数组 | 标题字体 |
| `mono_font` / `mono_latin_font` / `mono_cjk_font` | 字体名或数组 | 等宽代码字体 |
| `math_font` / `math_latin_font` | 字体名或数组 | 数学公式字体 |
| `emphasis_font` | 字体名或数组 | 配合 `elements.em.style = "font"` 使用的强调字体 |
| `font_size` | 数值 `12.0–28.0`（默认 `16.0`） | 正文字号（逻辑像素） |
| `line_height` | 数值 `1.1–2.4` | 正文行高倍数 |
| `letter_spacing` | 数值 `-0.05–0.25` | 正文字间距（em） |
| `paragraph_gap` | 数值 `0.3–2.5` | 段间距（单位 `em`，不要写 px） |
| `content_width` | 整数 `480–1600`（默认 `720`） | 正文栏宽（逻辑像素） |

### `[[fonts]]`（随包字体）

每个主题最多声明 **32** 个字体条目，单字体文件 ≤ **8 MiB**，整个主题包 ≤ **20 MiB**（最多 256 项、最大目录深度 8）。

| 字段 | 必填 | 类型 / 约束 | 说明 |
| --- | :---: | --- | --- |
| `family` | **是** | 字符串 | 必须出现在上述 `[typography]` 任一字体列表中 |
| `src` | **是** | 包内安全相对路径 | 仅支持 `.ttf`、`.otf`、`.ttc`；禁止符号链接、绝对路径与 `..` |
| `weight` | 否 | 整数 `100–900`（默认 `400`） | 字重 |
| `style` | 否 | `"normal"` \| `"italic"` | 字形 |
| `license` | 否 | 许可证名或包内路径 | 缺省会触发警告；若像路径（含 `/`、`\`、`:` 或 `.txt`/`.md`/`.rst`/`.html`）须指向包内真实常规文件 |

## 7. `[layout]` 窗口表面布局

所有字段均为可选逻辑像素（或布尔值），不声明的字段沿用宿主默认布局：

| 字段 | 类型 / 合法范围 | 说明 |
| --- | --- | --- |
| `surface_inset` | 整数 `0–32` | 编辑卡片四周留白 |
| `surface_radius` | 整数 `0–32` | 编辑卡片圆角 |
| `surface_gap` | 整数 `0–32` | 侧栏与编辑卡片间距 |
| `sidebar_inset` | 整数 `0–32` | 固定文件侧栏与窗口边缘距离 |
| `sidebar_radius` | 整数 `0–32` | 内收文件侧栏圆角 |
| `tree_radius` | 整数 `0–20` | 文件树当前文档选中圆角 |
| `tree_selection_inset` | 整数 `0–32` | 当前文档选中条左右边距（`0` 为铺满） |
| `tree_selection_shadow` | 布尔值 | 选中条下方是否绘制阴影 |
| `tree_icons` | 布尔值 | 写作文件树是否显示文件类型图标 |
| `tree_row_height` | 整数 `24–48` | 文件树舒适模式行高（用户选紧凑模式时优先紧凑值） |
| `tabs_inside` | 布尔值 | 标签栏是否嵌入编辑卡片内部 |
| `page_padding` | 整数 `0–100` | Markdown 阅读面单侧内边距（窄窗自动收缩） |
| `control_radius` / `tab_radius` | 整数 `0–16` | 控件与标签圆角 |
| `popup_radius` / `selection_radius` | 整数 `0–24` / `0–10` | 弹层与选中高亮圆角 |
| `density` | 枚举 | `"compact"` \| `"comfortable"` \| `"spacious"` |
| `status_height` | 整数 `20–40` | 状态栏高度 |
| `card_shadow` | 枚举 | `"none"` \| `"subtle"` \| `"elevated"` |
| `card_border_width` | 数值 `0–3` | 卡片边框宽度 |
| `tab_style` | 枚举 | `"joined"` \| `"pill"`（用户显式设置优先） |

## 8. `[elements.*]` 文档排版元素

> [!IMPORTANT]
> 几何与样式字段（字号比例、圆角、缩进、边框形态等）**只能** 写在顶层 `[elements.*]` 中；`[light.elements.*]` 与 `[dark.elements.*]` 仅允许覆盖颜色字段。

| 子表 | 允许字段与枚举 / 范围 |
| --- | --- |
| `headings`（全局） | `color`（色）、`line_height`（`1.0–2.0`）、`weight`（`100–900`）、`align`（`"left"` \| `"center"`）、`margin_top` / `margin_bottom`（`0.0–8.0` em） |
| `h1`–`h6`（分级别） | 含 `headings` 全部字段，另有：`scale`（`0.7–4.0`）、`font`（`"heading"` \| `"body"` \| `"mono"`）、`letter_spacing`（`-0.08–0.3`）、`rule_color`（色）、`rule_width`（`0.5–8.0`）、`uppercase`（bool）、`rule`（`"none"` \| `"below"` \| `"double"` \| `"left_bar"`）、`badge`（`"none"` \| `"prefix"` \| `"gutter"`）、`badge_bg` / `badge_color` / `badge_height`（`0.7–2.0`）/ `badge_radius`（`0–16`）、`bg` / `border` / `border_width`（`0–4`）/ `radius`（`0–32`）/ `padding_x` / `padding_y`（`0–3`） |
| `paragraph` | `first_line_indent`（`0–8`）、`focus_dim`（`0.1–0.9`） |
| `blockquote` | `style`（`"bar"` \| `"plain"` \| `"tinted"`）、`bar_width` / `indent` / `radius`（`0–128`）、`padding_x` / `padding_y`（`0–3`）、`margin_top` / `margin_bottom`（`0–8`）、`color` / `bar_color` / `bg`（色） |
| `inline_code` | `color` / `bg` / `border`（色）、`scale`（`0.6–1.2`）、`radius`（`0–128`） |
| `code_block` | `style`（`"flat"` \| `"outline"`）、`header_style`（`"default"` \| `"none"` \| `"label"` \| `"bar"` \| `"mac_dots"`）、`scale`（`0.6–1.2`）、`line_height`（`1.0–2.2`）、`letter_spacing`（`-0.05–0.25`）、`radius`（`0–128`）、`border_width`（`0–4`）、`padding_x` / `padding_y`（`0.2–3`）、`margin_top` / `margin_bottom`（`0–8`）、`bg` / `border` / `header_bg` / `lang_color` / `gutter_color` / `gutter_divider`（色） |
| `table` | `style`（`"grid"` \| `"horizontal"` \| `"striped"` \| `"grid_striped"`）、`font`（`"body"` \| `"mono"`）、`header_weight`（`100–900`）、`scale`（`0.6–1.2`）、`line_height`（`1.0–2.4`）、`frame`（bool）、`padding_x` / `padding_y`（`0–3` / `0–2` em）、`margin_top` / `margin_bottom`（`0–8`）、`outer_border_width` / `header_border_width` / `inner_border_width`（`0–4`）、`radius`（`0–128`）、`header_bg` / `header_color` / `stripe_bg` / `border` / `line`（色） |
| `list` | `bullet`（`"disc"` \| `"dash"` \| `"square"` \| `"twin"`）、`color`（色）、`indent`（`1.0–4.0`）、`gap`（`0.0–1.5`） |
| `checkbox` | `size`（`0.6–1.2`）、`radius`（`0–12`）、`done_strike`（bool）、`border` / `fill` / `check_color` / `done_color`（色） |
| `hr` | `height`（`0–128`）、`margin`（`0.0–8.0` em）、`color`（色） |
| `link` | `color`（色）、`underline`（`"always"` \| `"hover"` \| `"none"`）、`external_icon`（bool） |
| `wikilink` | `color`（色） |
| `syntax_marker` | `color`（色） |
| `math` | `align`（`"center"` \| `"left"`）、`scale`（`0.8–1.5`）、`rule_thickness`（`0.02–0.1`）、`border_width`（`0–4`）、`radius`（`0–32`）、`padding_x` / `padding_y`（`0–3`）、`margin_top` / `margin_bottom`（`0–8`）、`color` / `bg` / `border`（色） |
| `mermaid` | `style`（`"clean"` \| `"outline"` \| `"filled"`）、`font_scale`（`0.6–1.2`）、`edge_width`（`0.5–3`）、`edge_thick`（`1–5`）、`node_radius`（`0–20`）、`group_radius` / `round_radius`（`0–24`）、`margin_top` / `margin_bottom`（`0–8`）、`palette`（4–12 色数组）、`edge_color` / `edge_label_color` / `node_fill` / `node_border` / `node_text` / `group_fill` / `group_border` / `group_title` / `note_fill` / `note_border` / `head_fill`（色） |
| `strong` | `color`（色）、`weight`（`100–900`） |
| `em` | `style`（`"italic"` \| `"font"`）、`color`（色） |
| `mark` | `bg` / `color`（色） |
| `alerts` | `note`、`tip`、`important`、`warning`、`caution`（均为颜色） |

## 9. 可选方案：`[[colorways]]` 与 `[[rhythms]]`

每组最多 **8** 项。所有选项 `id` 须在组内唯一，长度 1–32，首字符为 `[a-z0-9]`，后续允许 `[a-z0-9-]`；`name` / `name_zh` 为 1–48 字符。

- **`[[colorways]]`**：`id`、`name`、`name_zh`（可选），以及与主题模式完全一致的 `light` 和/或 `dark` 调色板表（单模式只填对应那个，`auto` 须同时填两个）。
- **`[[rhythms]]`**：`id`、`name`、`name_zh`（可选）、`line_height`（`1.1–2.4`）、`paragraph_gap`（`0.3–2.5`）、`content_width`（可选整数 `480–1600`）。

## 10. WCAG 对比度校验门槛

运行 `cargo xtask theme check <dir> --json` 或桌面端加载主题时，引擎按实际绘制顺序合成半透明层后计算对比度。

### 阻止加载的硬性错误门槛

| 检查组合 | 最低对比度 |
| --- | :---: |
| `text / editor_bg`、`text_muted / editor_bg` | `4.5:1` |
| `text / group_bg` | `4.5:1` |
| `text_muted / group_bg` | `3.5:1` |
| `text / status_bar_bg`、`text / sidebar_bg` | `4.5:1` |
| `link / editor_bg`、`text_on_accent / accent_fill` | `4.5:1` |
| `text / selection` | `3.0:1` |
| `syntax.{text,keyword,builtin,string,number,function,decorator,property} / editor_bg` | `4.5:1` |
| `syntax.comment / editor_bg` | `3.5:1` |
| `ansi[i] / editor_bg`（深色跳过 `0`，浅色跳过 `15`） | `3.0:1` |
| 交互控件（`button.{primary,secondary,ghost,danger,toggle}`、`sidebar.search`、`tab`、`tab.outer`、`sidebar.row`、`window.close` 各状态） | `4.5:1` |

### 仅提示不阻断的警告项

- 正文 `text / editor_bg` 在 `4.5:1` 与 `7.0:1` 之间：建议提升至 ≥ `7:1` 以优化长文阅读体验。
- 深色模式 `editor_bg` 亮度 ≤ `0.005`（接近纯黑）。
- 缺少 `description`、缺少 `cover.webp`、或 `[[fonts]]` 条目缺少 `license`。

## 延伸阅读

- [编写配色与排版主题（theme.toml）](./custom-themes.md)
- [主题扩展与 Winc 配色（themes）](./contributes/themes.md)
- [校验、打包与上架商店](./publishing.md)
