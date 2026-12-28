# 文件图标主题（`iconThemes`）

`iconThemes` 用于为左侧工作区文件树中的文件和文件夹提供自定义 PNG 或独立 SVG 图标。

## 1. 在 `plugin.json` 中声明

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "example.paper",
  "name": "Paper Icons",
  "version": "1.0.0",
  "contributes": {
    "iconThemes": [
      { "id": "paper", "label": "Paper", "path": "theme.json" }
    ]
  }
}
```

- `id`：包内唯一的文件图标主题标识。
- `label`：展示在 **设置 → 外观 → 文件图标** 下拉菜单中的名称（支持 `%key%` 多语言占位符）。
- `path`：映射 JSON 文件相对于扩展根目录的路径，使用 `/` 分隔。

## 2. 编写图标映射文件（`theme.json`）

映射文件支持 `defaults`、`light`、`dark` 三个作用域，所有图标路径均相对于**映射文件所在目录**解析：

```json
{
  "defaults": {
    "file": "file.svg",
    "fileNames": {
      "README.md": "readme.svg",
      "CHANGELOG.md": "changelog.svg"
    },
    "fileExtensions": {
      "md": "paper.svg",
      "markdown": "paper.svg",
      "json": "json.svg",
      "toml": "toml.svg",
      "pdf": "pdf.svg"
    },
    "folder": "folder.svg",
    "folderExpanded": "folder-open.svg",
    "folderNames": {
      "assets": "assets.png",
      "docs": "docs.svg"
    },
    "folderNamesExpanded": {
      "assets": "assets-open.png",
      "docs": "docs-open.svg"
    }
  },
  "dark": {
    "fileExtensions": {
      "md": "paper-dark.svg"
    }
  }
}
```

## 3. 匹配优先级与回退规则

- **文件匹配顺序**：
  1. `fileNames` 中的完整文件名（**区分大小写**）
  2. `fileExtensions` 中的最后一个扩展名（**ASCII 不区分大小写**；界面隐藏 `.md` 后缀时依然生效）
  3. 通用文件图标 `file`
- **展开目录匹配顺序**：
  1. `folderNamesExpanded` 中的专属展开图标
  2. `folderNames` 中的专属折叠图标
  3. 通用展开图标 `folderExpanded`
  4. 通用折叠图标 `folder`
- **明暗模式覆盖**：每一级都会优先查找当前外观对应的 `light` 或 `dark`，找不到时回退到 `defaults`，最后回退到内置图标。

## 4. 上限与 SVG 安全限制

| 检查项 | 限制 / 规则 |
| --- | --- |
| 单包最多图标主题数 | `32` |
| 单包最多不同图标文件数 | `512` |
| 单包最多映射条目数 | `8,192` |
| 单个图标文件上限 | ≤ `256 KiB` |
| PNG 尺寸上限 | 单边 ≤ `1,024 px` |
| SVG 安全要求 | 必须为独立矢量文件；**禁止**嵌套图片、`<script>`、`foreignObject` 与 `<use>` |

## 5. 用户选择与配置存储

用户在 **设置 → 外观 → 文件图标** 选中你的图标主题后，Plinth 会将其保存在 `ui.fileIconTheme`，格式为 `<pluginId>:<iconThemeId>`（例如 `"example.paper:paper"`）。切回内置图标或 macOS 系统图标时会清除该键。

## 6. 本地校验与测试

```sh
# 免编译校验与打包
python3 scripts/check.py /path/to/my-icons --pack /path/to/my-icons.zip

# 若本机有 Plinth 源码，可一键生成标准图标包脚手架
cargo xtask plugin new target/paper --id example.paper
cargo xtask plugin check target/paper --json
```

## 延伸阅读

- **脚手架与示例**：在 Plinth 源码中运行 `cargo xtask plugin new target/paper --id example.paper` 可生成标准图标包，或在 [plinth-extensions 仓库](https://github.com/DEEIX-AI/plinth-extensions/tree/main/examples)查看示例与校验脚本。
- [清单规范（plugin.json）](../manifest.md)
- [校验、打包与上架商店](../publishing.md)
- [安全与纯资源模型](../permissions-and-security.md)
