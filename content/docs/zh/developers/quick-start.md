# 快速上手：开发第一个扩展

在「设置 → 扩展 → …」中新建扩展项目，选择配色主题、样式覆盖层、文件图标或写作模板。使用扩展 ID（如 `writer.paper`）作为文件夹名称。Plinth 会打开 `plugin.json`，不会自动安装。

## 第 1 步：创建主题项目

选择配色主题并添加说明文件与许可证。也可以从 Plinth 源码目录运行以下命令。

```sh
cargo xtask plugin new quiet-night --id yourname.quiet-night --theme
```

```text
quiet-night/
├── plugin.json     # 扩展清单（严格 JSON）
├── theme.toml      # 配色与排版定义（theme.toml v2）
├── README.md       # 简介、明暗模式说明、许可证与致谢
└── LICENSE         # 完整许可证文本（须保留上游配色/字体许可证）
```

修改 `plugin.json` 中的 `id` 与 `name`。注意 **`plinth.*` 前缀保留给官方扩展**，社区扩展请使用唯一标识（如 `yourname.quiet-night`）：

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "yourname.quiet-night",
  "name": "Quiet Night",
  "version": "1.0.0",
  "contributes": {
    "themes": ["theme.toml"]
  }
}
```

## 第 2 步：编辑 `theme.toml`

让 `id` 与 `plugin.json` 保持一致，并按需调整配色与排版（完整字段见[编写配色与排版主题](./custom-themes.md)）：

```toml
schema_version = 2
id = "yourname.quiet-night"
name = "Quiet Night"
version = "1.0.0"
author = "Your Name"
description = "适合夜间写作的沉静深色配色。"
color_scheme = "dark"

[palette]
frame = "#111216"
card = "#181a20"
text = "#e8e8ed"
text_muted = "#9496a1"
accent = "#7d82ff"
selection = "#2a2d45"

[typography]
font_size = 16
line_height = 1.65
paragraph_gap = 0.55
content_width = 720
```

> [!TIP]
> 当 `[palette]` 提供了 `frame`、`card`、`text`、`text_muted`、`accent`、`selection` 六个不透明六位十六进制 RGB 色值时，目录构建脚本会自动为你的主题生成色卡预览（`themePreview`）。

## 第 3 步：本地校验与打包

在 `plinth-extensions` 仓库根目录运行：

```sh
python3 scripts/check.py /path/to/quiet-night --pack /path/to/quiet-night.zip
```

该脚本会一次完成以下检查：

- ZIP 归档安全性、条目数与体积上限
- 严格 JSON 格式（无注释、无重复键、无尾随逗号）
- `README.md` 与 `LICENSE` 是否齐全
- `theme.toml` 核心字段、色值格式与 `paragraph_gap` 合法范围
- 纯资源准入规则（无非法贡献点、权限声明或越界路径）

校验通过后会生成可复现的 `quiet-night.zip`，并输出 **64 位 SHA-256 摘要** 以及可直接保存的 **`plugins/<id>.json` 模板**。

> [!NOTE]
> 如果本机同时克隆了 `DEEIX-AI/plinth` 主仓库，还可以运行 `cargo xtask theme check /path/to/quiet-night --json` 检查完整的 WCAG 对比度诊断，或使用 `cargo xtask theme-preview` 生成预览图。

## 第 4 步：在桌面端本地试装

1. 打开 Plinth 桌面版，进入 **设置 → 扩展**。
2. 点击 **手动安装…**，选中刚才生成的 `quiet-night.zip`。
3. 核对信息并确认安装。
4. 前往 **设置 → 外观**，在深色主题（或对应外观模式）下选择 **Quiet Night** 验证效果。

## 第 5 步：发布并提交目录 PR

1. 将 `quiet-night/` 推送到你自己的公开 GitHub 仓库。
2. 创建与版本号对应的 GitHub Release（例如标签 `v1.0.0`），并将 `quiet-night.zip` 作为附件上传。
3. 在你 Fork 的 [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) 仓库中，**仅新增** `plugins/yourname.quiet-night.json`（填入你的仓库名、Release 标签、ZIP 文件名与第 3 步输出的 SHA-256）。
4. 向该目录仓库提交 PR。保留生成的 `index.json` 和 `official.rev` 原样。

完整审核标准见[校验、打包与上架商店](./publishing.md)。

## 延伸阅读

- [开发写作模板与右侧栏面板](./contributes/templates.md)

- [清单规范（plugin.json）](./manifest.md)
- [编写配色与排版主题（theme.toml）](./custom-themes.md)
- [文件图标主题（iconThemes）](./contributes/icon-themes.md)
- [界面语言包（localizations）](./contributes/language-packs.md)
