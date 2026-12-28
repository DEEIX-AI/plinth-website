# 清单规范（`plugin.json`）

每个 Plinth 扩展包根目录都必须包含一个 `plugin.json` 清单文件，且安装后的目录名必须与清单中的 `id` 完全一致。

完整的 Draft 2020-12 Schema 见 [plugin.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/plugin.schema.json)（与 `DEEIX-AI/plinth` 同步）。在 Plinth 源码目录中也可以用 `cargo xtask plugin schema` 导出最新定义。

> [!IMPORTANT]
> 桌面端本地手动安装支持 JSONC（允许注释与尾随逗号），但**提交到官方目录的发行 ZIP 内 `plugin.json` 必须为严格 JSON**（禁止注释、重复键与尾随逗号），且体积不超过 `256 KiB`。

## 顶层字段（严格 Schema）

包内的 `plugin.json` 描述功能。商店的最低版本 `minPlinth`、下载地址和校验值属于[登记文件](./publishing.md)，与包内清单分开。

| 字段 | 必填 | 类型 / 精确约束 | 说明 |
| --- | :---: | --- | --- |
| `$schema` | 否 | 字符串 | 推荐指向 `schemas/plugin.schema.json`，供编辑器补全与校验（运行时忽略） |
| `id` | **是** | 字符串（目录上限 ≤ 80 字符） | 唯一标识，匹配 `^[a-z0-9][a-z0-9_-]*(?:\.[a-z0-9][a-z0-9_-]*)+$`；`plinth.*` 保留给官方扩展 |
| `name` | **是** | 字符串（`localized`） | 显示名称；支持纯文本或引用 `locales/*.json` 的 `%key%` |
| `version` | **是** | 字符串（SemVer） | 上架目录须使用严格三段式 `MAJOR.MINOR.PATCH`；包字节变化必须升版 |
| `description` | 否 | 字符串（`localized`） | 展示在扩展页的简短说明；支持 `%key%` |
| `platforms` | 否 | 唯一枚举数组（≥ 1 项） | 可选的操作系统过滤：`"macos"`、`"linux"`、`"windows"` |
| `contributes` | 否\* | 对象（禁止未知键） | 声明扩展提供的资源贡献（\*可用扩展至少须声明一项有效贡献） |

> [!NOTE]
> 为兼容早期已发布的官方语言包，Plinth 会静默忽略已弃用的可选字符串字段 `"winc"` 与空数组 `"permissions": []`。新扩展无需填写这两个字段；任何非空 `"permissions"` 都会被拒绝。

### 核心复用定义（`$defs`）

- **`relativePath`（安全相对路径）**：包内相对路径一律使用 `/` 分隔，不得以 `/` 开头，不得含反斜杠 `\`，不得含 `.` 或 `..` 段。
- **`localized`（多语言引用）**：写作 `%key%` 以引用 `locales/<BCP47>.json` 中的键，其中 `key` 匹配 `^[A-Za-z][A-Za-z0-9._-]*$`。

## `contributes` 总览

| 贡献点 | 桌面端行为 | 指南 |
| --- | --- | --- |
| `themes` | 将 Plinth `theme.toml` 或 JSONC 配色主题加入「设置 → 外观」 | [主题扩展（themes）](./contributes/themes.md) |
| `styleOverlays` | 将声明式样式覆盖层 TOML 叠加在当前主题之上 | [主题扩展（themes）](./contributes/themes.md) |
| `iconThemes` | 为侧栏文件树提供自定义 SVG / PNG 文件图标 | [文件图标主题（iconThemes）](./contributes/icon-themes.md) |
| `localizations` | 向「设置 → 通用 → 显示语言」添加单个 BCP 47 Fluent `.ftl` 界面语言包（须为包内唯一贡献） | [界面语言包（localizations）](./contributes/language-packs.md) |
| `templates` | 每个 Markdown 模板生成一条插入命令（0.1.4 预览） | [写作模板](./contributes/templates.md) |
| `panels` | 可选的原生右侧栏面板，引用同包模板（0.1.4 预览） | [右侧栏](./contributes/templates.md) |

## 本地化扩展元信息（`locales/*.json`）

如果想让扩展自身的名称、简介和图标主题标签随 Plinth 界面语言切换，可在清单中使用 `%key%` 占位符，并在包内附带 `locales/<BCP47>.json`：

`plugin.json` 片段

```json
{
  "name": "%name%",
  "contributes": {
    "iconThemes": [
      { "id": "paper", "label": "%iconLabel%", "path": "theme.json" }
    ]
  }
}
```

`locales/zh-CN.json`

```json
{
  "name": "纸墨图标",
  "iconLabel": "纸墨"
}
```

> [!NOTE]
> `locales/*.json` 提供扩展名称、说明、图标标签和模板、面板标题的译文。界面语言包使用单独的 `localizations` 贡献和 Fluent 文件。

## 核心诊断字段（`cargo xtask plugin check <zip>`）

在源码仓库中运行校验时，报告包含以下字段：

- `compatible`：是否满足当前平台约束。
- `canActivate`：整包是否满足纯资源准入且包含可加载资源。
- `resourceIssue`：为 `null` 表示符合纯资源准入规则，否则给出拒绝原因。
- `themes` / `styleOverlays` / `iconThemes` / `localizations`：已加载资源与语言覆盖率统计。
- 开发版还会列出 `templates`、`panels` 和本地示例标志 `developmentOnly`。

## 延伸阅读

- [扩展总览](./overview.md)
- [安全与纯资源模型](./permissions-and-security.md)
- [校验、打包与上架商店](./publishing.md)
