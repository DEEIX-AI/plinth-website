# 设置总览与配置文件

在界面里修改的每一项设置，都会由 Plinth 保存为结构清晰的明文 JSON 文件。无论是备份迁移多台设备的写作环境，还是给团队项目固定统一的附件存放规则，都可以直接查看和编辑配置。

![通用设置页包含语言、默认打开方式、启动恢复与网络代理等基础选项](../assets/settings-general.png)

## 全部 13 个设置页面

点击左侧边栏底部的 **`⚙ 设置`** 按钮，或按 `⌘,`（Windows / Linux：`Ctrl+,`）打开独立设置窗口。左侧采用可折叠的树形分类导航，展开分组后可直接定位到对应小节锚点，并配备顶部搜索与可搜索下拉选择器：

- **通用**：显示语言（内置简中 / 英文，启用扩展后可在菜单内快捷下载 12 种官方语言包）、自动检查更新、系统默认 Markdown 打开方式、启动器命令 `plinth`、网络代理。
- **外观**：浅色 / 深色 / 自动模式、内置与自定义主题选择、图标风格与文件图标主题、推荐字体与西文/CJK 分离字体、排版刻度滑杆、主题配色与主题工作室。
- **布局**：标题栏样式、状态栏显隐、侧栏毛玻璃效果（macOS，默认关闭）与动效开关（动效细分项收至二级页）。
- **编辑与写作**：自动配对、中文排版四件套、智能标点、英文拼写检查、光标与滚动体验。
- **Markdown**：实时排版 / 源码默认模式、保留单回车换行、代码块、数学公式、Mermaid 图表与浮动工具栏。
- **文件与保存**：自动保存、切换文件时保存、热退出、关闭确认、冲突处理与启动恢复。
- **工作区**：`files.exclude` 排除规则、文件树交互偏好与已注册目录管理。
- **图像与附件**：默认图片存放目录、命名模板与远程网络图片加载策略。
- **导出**：PDF 纸张尺寸、HTML 内联资源、Markdown Frontmatter 保留策略。
- **快捷键**：`idea` / `vscode` 预设切换与单条组合键录制。
- **扩展**：总开关、发现扩展商店、手动安装本地包与启停管理。
- **终端**：默认 Shell、面板位置、字体、字号与终端行为。
- **关于**：版本号、更新日志与产品资源链接。

![编辑与写作设置页集中提供自动配对、中文排版、智能标点与拼写检查选项](../assets/settings-editor.png)

## 用户配置文件路径

运行 `plinth config path` 查看当前用户配置文件。它只指向用户设置。要定位内置工作区、日志或草稿，见[应用数据目录树](../workspace/data-and-backups.md)。

| 操作系统 | 默认位置 |
| --- | --- |
| **macOS** | `~/Library/Application Support/Plinth/config.json` |
| **Windows（安装版）** | `%APPDATA%\Plinth\config.json` |
| **Windows（便携版）** | `<exe_dir>\data\config\config.json`，旧布局为 `<exe_dir>\data\config.json` |
| **Linux（XDG）** | `$XDG_CONFIG_HOME/plinth/config.json`（默认 `~/.config/plinth/config.json`） |

## 工作区级局部覆盖（`.plinth/config.json`）

在笔记文件夹根目录创建 `.plinth/config.json`，可为该工作区单独覆盖附件路径、排除规则或格式化偏好（优先级高于全局用户配置）。配置文件还支持顶层 `$schema` 字段，方便编辑器补全与校验：

```json
{
  "markdown": {
    "imageFolder": "./assets",
    "imageName": "${filename}-${date}"
  },
  "files": {
    "exclude": [".git", ".DS_Store", "node_modules"]
  }
}
```

## 常用配置键速查表

以下键名、枚举值与默认值均核对自 `crates/plinth-config/src/config/json_schema/specs.rs`（仅列出常用有效键，不含已废弃兼容键）。

### 顶层（语言与主题）

| 键名 | 类型 / 枚举值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `$schema` | 字符串 | 无 | 可选的 JSON Schema 地址，供编辑器校验 |
| `language` | `"auto"` \| `"en-US"` \| `"zh-CN"` | `"auto"` | 界面显示语言（启用语言包扩展后可填对应 BCP 47 标签） |
| `theme` | `"auto"` \| `"light"` \| `"dark"` | `"auto"` | 配色外观模式 |
| `lightTheme` / `darkTheme` | 字符串 | `"paper"` / `"ember"` | 浅色 / 深色外观使用的主题 ID |
| `themeColors` | 对象映射 | 无 | 按主题 ID 与明暗角色记忆自定义色值 |
| `themeColorways` / `themeRhythms` | 对象映射 | 无 | 按主题 ID 记忆的备选配色与阅读节奏 |
| `themeOptions` | 对象映射 | 无 | 按主题 ID 记忆的 `[[option_groups]]` 样式选项覆写 |

### `editor.*`（编辑、启动与自动保存）

| 键名 | 类型 / 枚举值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `editor.font` / `editor.latinFont` / `editor.cjkFont` / `editor.size` | 字符串 / 数值 `8–32` | 系统默认 | 源码编辑区等宽字体（支持西文/CJK 分别覆盖）与字号 |
| `editor.tabWidth` | 整数 `1–16` | `4` | 制表符显示空格宽度 |
| `editor.autoSave` | `"afterDelay"` 或 `"off"` | `"afterDelay"` | 停止输入后保存到原文件 |
| `editor.autoSaveDelay` | 10–600000 毫秒 | `10` | 即时保存使用 10 毫秒延迟。实际写盘时间取决于设备。 |
| `editor.saveOnSwitch` | 布尔值 | `false` | 切换文件时保存。设为 `true` 后，切换到其他文件前保存当前修改，独立于计时保存。 |
| `editor.hotExit` | 布尔值 | `true` | 退出保留未保存内容并在下次启动恢复 |
| `editor.confirmClose` | 布尔值 | `false` | 关闭窗口或退出前是否确认 |
| `editor.startupBehavior` | 启动策略枚举 | 恢复文件夹和文件 | 启动显示起始页、恢复文件夹或恢复文件夹与文件 |
| `editor.externalFileOpen` | `"standalone"` \| `"new-tab"` \| `"new-window"` | `"standalone"` | 外部单文件打开方式 |
| `editor.dropFolder` | `"ask"` \| `"add"` \| `"open"` | `"ask"` | 拖入目录时的处理方式 |
| `editor.stickyScroll` / `wordWrap` / `minimap` | 布尔值 | `true` / `false` / `false` | 粘性滚动、自动换行与缩略图 |
| `editor.outline` / `lineNumbers` / `statusBar` | 布尔值 | `true` | 大纲面板、源码行号与状态栏开关 |
| `editor.renderWhitespace` | `"none"` \| `"selection"` \| `"trailing"` \| `"all"` | `"selection"` | 空白字符显示策略 |
| `editor.diffInline` | 布尔值 | `false` | 差异对比使用单栏内联视图 |
| `editor.restoreWindow` | 布尔值 | `true` | 启动时恢复窗口位置与大小 |

旧配置中的 `editor.autoSave` 若为 `"onFocusChange"` 或 `true`，计时保存关闭。此时若未设置 `editor.saveOnSwitch`，切换文件或编辑区、窗口失去焦点时仍会保存。显式设置 `editor.saveOnSwitch` 后，切换保存按该值执行，失焦保存停用。旧值 `false` 等同于 `"off"`。

### `ui.*`、`statusBar.*` 与 `tree.*`（界面、状态栏与文件树）

| 键名 | 类型 / 枚举值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ui.font` / `ui.latinFont` / `ui.cjkFont` / `ui.size` / `ui.zoom` | 字符串 / `8–24` / `70–200` | 系统 / `100` | 界面字体（支持西文/CJK 分别覆盖）、字号与窗口缩放百分比 |
| `ui.layoutPreset` | `"minimal"` \| `"document"` \| `"workbench"` | `"document"` | 界面布局预设 |
| `ui.tabBarMode` / `ui.tabStyle` | `"multi-only"`\|`"always"` / `"joined"`\|`"pill"` | `"multi-only"` / `"joined"` | 顶栏标签显隐与外观样式 |
| `ui.sidebarVibrancy` / `ui.sidebarTransparency` | 布尔值 / `20–100` | `false` / 浅 80 深 60 | macOS 侧栏毛玻璃效果与 5 档透明度（20/40/60/80/100%） |
| `ui.sidebarDensity` / `ui.outlineSide` | `"compact"`\|`"comfortable"` / `"left"`\|`"right"` | `"comfortable"` / `"left"` | 侧栏密度与大纲停靠位置 |
| `ui.fileIcons` / `ui.fileIconTheme` | `"plinth"`\|`"system"` / 字符串 | 默认 / 无 | 文件图标模式与已安装图标主题（`plugin:theme`） |
| `ui.hideMarkdownExtension` | 布尔值 | `true` | 写作侧栏隐藏 `.md` / `.markdown` 后缀 |
| `ui.accentColor` | `#RRGGBB` | 无 | 自定义界面强调色 |
| `ui.animations` | 布尔值 | `true` | 界面过渡动画总开关（未设时跟随系统） |
| `ui.wordCountUnit` | `"words"` \| `"characters"` \| `"characters-with-spaces"` | `"words"` | 字数统计口径 |
| `statusBar.mode` | `"hidden"` \| `"bar"` \| `"floating"` | `"hidden"` | 状态栏模式（支持 `autoFade` 自动淡出） |
| `tree.confirmDragAndDrop` / `compactFolders` / `previewOnClick` | 布尔值 | `true` / `true` / `false` | 拖拽确认、折叠单子目录、单击预览标签 |

### `files.*`（文件过滤、命名与双链更新）

| 键名 | 类型 / 枚举值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `files.exclude` | 字符串数组 | `[]` | 文件树与搜索排除的 glob 模式 |
| `files.visibility` / `files.showHidden` | `"all"`\|`"supported"`\|`"custom"` / 布尔值 | `"custom"` / `false` | 文件树显示范围与隐藏文件开关 |
| `files.eol` / `files.insertFinalNewline` | `"lf"`\|`"crlf"` / 布尔值 | `"lf"` / `false` | 默认换行符与末尾换行 |
| `files.confirmDelete` / `files.trashDestination` | 布尔值 / `"system-trash"`\|`"workspace-trash"`\|`"permanent"` | `true` / `"system-trash"` | 删除确认与回收去向 |
| `files.defaultExtension` / `files.defaultFileName` | `"md"`\|`"markdown"`\|`"txt"` / `"untitled"`\|`"heading"` | `"md"` / `"untitled"` | 新建笔记默认后缀与建议文件名 |
| `files.sortOrder` | `"name-asc"`\|`"name-desc"`\|`"modified-desc"`\|`"created-desc"` | `"name-asc"` | 文件树排序方式 |
| `files.autoUpdateLinks` | `"always"` \| `"ask"` \| `"never"` | `"always"` | 移动 / 重命名时同步更新双链策略 |

### `markdown.*`（排版、方言开关、中文辅助与附件）

| 键名 | 类型 / 枚举值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `markdown.bodyFont` / `headingFont` / `latinFont` / `cjkFont` | 字符串 | 无 | 正文、标题及西文/CJK 分离字体族 |
| `markdown.customFontSize` / `fontSize` | 布尔值 / `12–28` | `false` / `16` | 自定义正文字号 |
| `markdown.lineHeight` / `paragraphSpacing` / `letterSpacing` | `1.0–2.8` / `0.0–3.0` / `-0.05–0.20` | 随主题 | 行高、段距（em）与字间距（em） |
| `markdown.contentWidth` / `textWidth` | `400–2400` / `"narrow"`\|`"standard"`\|`"wide"`\|`"full"` | 随主题 / `"standard"` | 正文最大宽度与预设档位 |
| `markdown.firstLineIndent` | 整数 `0–8` | `0` | 段落首行缩进字符数（`0` 关闭） |
| `markdown.preserveLineBreaks` / `strictMode` | 布尔值 | `true` / `false` | 保留单回车换行 / 严格 CommonMark 模式 |
| `markdown.frontMatterView` | `"properties"` \| `"source"` \| `"hidden"` | `"properties"` | YAML 属性头展示样式 |
| `markdown.focusMode` / `typewriterMode` | `"off"`\|`"sentence"`\|`"paragraph"` / 布尔值 | `"off"` / `false` | 专注与打字机模式 |
| `markdown.autoSpaceCjk` / `autoPairCjk` / `cornerQuotes` / `cjkShortcuts` | 布尔值 | `false` / `true` / `false` / `true` | 中文排版四件套开关 |
| `markdown.smartQuotes` / `smartDashes` / `textReplacements` | 布尔值 | `false` | 智能弯引号、破折号与文本替换 |
| `markdown.highlight` / `superSub` / `wikiLinks` / `footnotes` / `callouts` / `comments` | 布尔值 | `true` | 扩展语法分项开关 |
| `markdown.mathEnabled` / `mathSingleDollar` / `mathLatexDelimiters` / `mermaidEnabled` | 布尔值 | `true` | 数学公式定界符与 Mermaid 开关 |
| `markdown.remoteImages` / `localizeRemoteImages` | 布尔值 | `false` / `false` | 加载网络图片与粘贴时自动保存到本地 |
| `markdown.imageFolder` / `imageName` | 字符串 | 新用户使用文档旁的 `assets/` 子目录，文件名默认为 `image` | 图片保存目录与命名模板 |
| `markdown.imageInsertAction` / `imagePathStyle` | `"copy-external"`\|`"copy-always"`\|`"keep-path"` / `"relative"`\|`"dot-slash"`\|`"absolute"` | `"copy-external"` / `"relative"` | 插入图片复制策略与链接格式 |
| `markdown.selectionToolbar` / `autoPair` / `tabEscape` | 布尔值 | `true` | 浮动工具栏、括号配对与 Tab 跳出 |
| `markdown.typoraHeadingShortcuts` | 布尔值 | `false` | Typora 风格 `⌘/Ctrl+1..6` 标题快捷键 |

### `export.*`、`sync.*`、`update.*`、`network.*`、`terminal.*` 与 `experimental.*`

| 键名 | 类型 / 枚举值 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `export.pdfPageSize` | `"a4"` \| `"letter"` \| `"a5"` | `"a4"` | PDF 纸张尺寸 |
| `export.htmlInlineAssets` / `pdfIncludeOutline` / `pdfHeaderFooter` | 布尔值 | `true` | HTML 内联资源、PDF 书签与页眉页脚 |
| `export.imageScale` | `"1x"` \| `"2x"` \| `"3x"` | `"2x"` | PNG 长图导出倍率 |
| `export.markdownWikilinksToRelative` / `markdownFrontMatter` | 布尔值 / `"keep"`\|`"strip"` | `true` / `"keep"` | 导出 Markdown 转换双链与保留属性头 |
| `sync.conflictPolicy` | `"auto-merge"` \| `"always-ask"` | `"auto-merge"` | 外部改动冲突处理策略 |
| `update.autoCheck` | 布尔值 | `true` | 自动检查更新 |
| `network.systemProxy` / `network.proxy` | 布尔值 / 字符串 | `true` / 无 | 跟随系统代理或手动 HTTP/SOCKS 代理 |
| `terminal.enabled` / `position` / `scrollback` | 布尔值 / `"bottom"`\|`"right"` / `0–1000000` | `false` / `"bottom"` / `10000` | 内置终端开关、停靠位置与回滚行数 |
| `format.onSave` / `format.fixOnSave` / `format.commands` | 布尔值 / 布尔值 / 对象映射 | `false` / `false` / 无 | 保存时格式化与修复命令 |
| `keyboard.shortcuts` | 命令 → 按键数组映射 | 无 | 自定义快捷键覆写（空数组解绑） |
| `experimental.extensions` | 布尔值 | `true` | [扩展总开关](./extensions.md)，管理主题、样式覆盖层、文件图标及语言包。也可管理写作模板及面板。 |

## 延伸阅读

- [笔记、设置与备份位置](../workspace/data-and-backups.md)
- [外观、主题与字体排版](./themes-and-typography.md)
- [快捷键与键位方案](./shortcuts.md)
- [扩展商店与语言包](./extensions.md)

## 写作与导航（0.1.7）

在正文或引用段首按 Tab 可插入两个空格。在设置里搜索「正文 Tab 缩进」可选择全角或半角。将指针移到页面左侧的大纲上可查看并跳转到标题，也可以固定大纲。
