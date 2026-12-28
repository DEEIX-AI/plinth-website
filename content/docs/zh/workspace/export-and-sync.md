# 导出与云盘 / Git 协同

Plinth 内置无需第三方依赖的原生导出管线，同时保持 100% 纯文本文件夹结构，方便你把文档无缝交给自己信任的云盘或 Git 仓库完成多端同步与版本回溯。

## 原生导出四种格式

通过菜单栏 **文件 → 导出**，或在命令面板搜索「导出」即可输出以下格式：

| 格式 | 适用场景 | 关键特性 |
| --- | --- | --- |
| **PDF** | 打印归档、正式审阅、邮件附件 | 延续当前主题配色与排版，保留矢量文字、公式与图表，生成书签目录 |
| **HTML** | 单文件分发、离线浏览、博客草稿 | 默认将样式和本地相对图片内联进单个 `.html`，转发不丢图 |
| **PNG 长图** | 移动端阅读、聊天转发、社交分享 | 按舒适正文栏宽输出高清长图，所见即所得 |
| **Markdown** | 平台投稿、迁移归档、静态站构建 | 生成干净的标准 `.md` 并整理所依赖的相对路径图片 |

![导出设置页可预先配置 PDF 纸张尺寸、HTML 资源内联与 Markdown Frontmatter 选项](../assets/settings-export.png)

## 导出设置项说明

在 **设置 → 导出**（对应 `config.json` 中的 `export.*` 字段）中调整默认参数：

- **PDF 纸张尺寸**（`export.pdfPageSize`）：可选 `a4`、`letter`、`a5`。
- **HTML 内联资源**（`export.htmlInlineAssets`）：发送给别人单个 `.html` 文件时保持开启；放到已有静态站目录托管时可关闭以减小文件体积。
- **Markdown 保留属性头**（`export.markdownFrontMatter`）：向不支持 YAML Frontmatter 的平台发布时关闭此项，导出时自动剥离顶部 `---` 块。

> [!TIP]
> 导出会沿用当前正在使用的主题色调。需要白底打印稿时，可先在「设置 → 外观」临时切为浅色主题再导出 PDF；也支持用外部资源校验确保导出不会意外访问越界本地路径。

## 系统云盘多端同步

直接用 Plinth 打开位于系统云盘目录中的文件夹即可：

- **iCloud Drive**（macOS / Windows）
- **OneDrive**、**Dropbox**、**Google Drive**
- **Syncthing** 或本地挂载的 WebDAV 目录

窗口切到后台时，Plinth 会暂停云盘同步状态图标的动画以节省空闲资源。两台设备同时改写同一篇笔记时，Plinth 会通过[外部冲突检测](./autosave-and-conflicts.md)提示核对。

## Git 版本管理与协同

如果你的笔记是技术文档库或博客源码仓库：

1. 直接用 Plinth 打开 Git 仓库根目录，搜索自动遵守 `.gitignore`。
2. 在[内置终端](../guides/terminal-and-ai.md)中随时运行 `git status`、`git diff`、`git commit` 与 `git push`。
3. 如需将 Plinth 设为 `git commit` 默认编辑器：

```sh
export EDITOR="plinth --wait"
```

4. 如需在终端移动笔记并同时更新工作区链接，使用 `plinth mv --dry-run old.md new.md` 预览后再正式执行。

## 延伸阅读

- [笔记、设置与备份位置](./data-and-backups.md)
- [自动保存、恢复与外部冲突](./autosave-and-conflicts.md)
- [图片与附件](../writing/images.md)
- [命令行与 URI 协议](../guides/command-line.md)
- [内置终端与外部 AI 协同](../guides/terminal-and-ai.md)
