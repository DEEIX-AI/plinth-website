# 笔记、设置与备份在哪里？

打开已保存的笔记，在[命令面板](../interface/command-palette.md)执行「在目录中显示当前文件」。如果用过多个工作区，安装了[命令行工具](../guides/command-line.md)后还可以运行 `plinth workspaces` 查看已登记的路径。

## 先找笔记

**打开文件夹**会直接读写原来的文件。下面是一个例子，图片目录取决于你的[附件设置](../writing/images.md)。

```text
旅行/
├── 行程.md
├── 清单.md
├── 图片/
│   └── 车票.png
└── .plinth/
    └── config.json    仅在保存工作区设置后出现
```

**新建工作区**会在本机的状态目录下创建文件夹。这里的 `workspaces/` 可能存着你唯一的一份笔记。`workspaces.json` 记录了工作区的位置，单独复制这个文件无法带走笔记。

## 再找应用数据

下面以 macOS 为例。打开访达，按 `⇧⌘G`，粘贴 `~/Library/Application Support/Plinth/`。用过相应功能后，你可能会看到这些内容。

```text
~/Library/Application Support/Plinth/
├── workspaces/          内置工作区的实际文件
│   └── 旅行/            示例工作区
│       └── 行程.md
├── workspaces.json      工作区列表
├── config.json          用户设置
├── themes/              自定义主题
├── extensions/          安装的扩展
├── fonts/               导入的字体
├── backups/             未保存的编辑
├── discarded-drafts/    选择「不保存」后保留的草稿
└── local-history/       已保存文件的本地历史
```

- **Windows 安装版**在资源管理器地址栏输入 `%LOCALAPPDATA%\Plinth\workspaces` 找内置笔记。设置、主题和扩展在 `%APPDATA%\Plinth`。
- **Linux** 默认在 `~/.local/state/plinth/workspaces/` 找内置笔记，设置在 `~/.config/plinth/`。自定义 XDG 路径见下表。
- **Windows 便携版**先看 `plinth.exe` 旁的 `data`。新布局用 `data\state\workspaces` 和 `data\config\config.json`。旧版可能直接用 `data\workspaces` 和 `data\config.json`。

## 换机、重装或清理磁盘前

1. 保存所有要保留的草稿。找不到刚写的内容时，先看[恢复草稿与旧版本](./autosave-and-conflicts.md)。
2. 退出 Plinth。把每个外部笔记文件夹和内置 `workspaces/` 复制到独立位置。另存放在工作区外的附件也要带上。
3. 用副本打开几篇笔记，核对图片和跨目录链接。想保留偏好，再复制 `config.json` 和自定义资源。

**不要把整个应用数据目录当成缓存删除。** 云盘会传播误删，保留一份能单独恢复的备份。

## 各系统的默认路径

运行 `plinth config path` 可以核对当前配置文件路径。下表列出未指定自定义路径时的位置。

| 数据层 | macOS | Windows（安装版） | Linux（XDG） |
| --- | --- | --- | --- |
| **配置、主题、扩展**<br>（`config.json`、`themes/`、`extensions/`） | `~/Library/Application Support/Plinth/` | `%APPDATA%\Plinth\` | `$XDG_CONFIG_HOME/plinth/`<br>（默认 `~/.config/plinth/`） |
| **状态与恢复数据**<br>（`workspaces/`、`backups/`、`discarded-drafts/`、`local-history/`） | `~/Library/Application Support/Plinth/` | `%LOCALAPPDATA%\Plinth\` | `$XDG_STATE_HOME/plinth/`<br>（默认 `~/.local/state/plinth/`） |
| **持久资产**<br>（私有字体库 `fonts/`） | `~/Library/Application Support/Plinth/fonts/` | `%LOCALAPPDATA%\Plinth\fonts\` | `$XDG_DATA_HOME/plinth/fonts/`<br>（默认 `~/.local/share/plinth/fonts/`） |
| **可重建缓存** | `~/Library/Caches/io.github.loosand.plinth/` | `%LOCALAPPDATA%\Plinth\Cache\` | `$XDG_CACHE_HOME/plinth/`<br>（默认 `~/.cache/plinth/`） |
| **运行日志与崩溃记录** | `~/Library/Logs/Plinth/` | `%LOCALAPPDATA%\Plinth\Logs\` | `$XDG_STATE_HOME/plinth/logs/` |
| **单实例运行锁** | `$TMPDIR/plinth-<uid>/locks/` | `%TEMP%\Plinth\locks\` | `$XDG_RUNTIME_DIR/plinth/locks/`<br>（回退 `/tmp/plinth-<uid>/locks/`） |

**macOS 大小写说明**：若历史目录 `~/Library/Application Support/plinth/` 已存在且新目录尚不存在，Plinth 会继续沿用旧目录名以保持平滑兼容。

### 环境变量隔离（调试 / 沙盒排查）

需要启动一份完全不影响日常数据的干净实例时，可通过环境变量覆盖存储位置（分层变量优先级高于总根 `PLINTH_DATA_ROOT`）：

- 总根：`PLINTH_DATA_ROOT`（其下自动分为 `config/`、`state/`、`cache/`、`logs/`、`runtime/`）
- 分层覆盖：`PLINTH_CONFIG_DIR`、`PLINTH_STATE_DIR`、`PLINTH_CACHE_DIR`、`PLINTH_LOGS_DIR`、`PLINTH_RUNTIME_DIR`、`PLINTH_LOCK_DIR`

排查问题时的即用命令见[常见问题排查](../guides/troubleshooting.md)。

## 工作区设置和 Git

[工作区设置](../customization/settings-and-config.md)保存在 `.plinth/config.json`。分享前检查个人路径和团队偏好。先查看隐藏目录中的内容，再决定要纳入版本控制的文件。

### 笔记库推荐 `.gitignore` 模板

```gitignore
# Plinth 本机缓存、历史与临时文件
.plinth/cache/
.plinth/history/
.plinth/attribution/
*.tmp
*.bak

# 系统元数据
.DS_Store
Thumbs.db
```

## 支持的文件格式总表

| 类别 | 支持后缀 | 打开与预览方式 |
| --- | --- | --- |
| **Markdown 文档** | `.md`、`.markdown`、`.mdown`、`.mkd`、`.mkdn` | 实时排版 / 纯文本源码秒切（`⌘/` / `Ctrl+/`） |
| **数据表格** | `.csv`、`.tsv` | 内置结构化表格预览与源码编辑 |
| **结构化配置** | `.json` | 内置结构图预览与语法高亮编辑 |
| **矢量与图表** | `.svg`、`.mmd`、`.mermaid` | 内置矢量图像 / Mermaid 图表渲染与源码对照 |
| **数据库视图** | `.base` | 兼容 Obsidian Bases 的内置表格预览 |
| **静态网页** | `.html`、`.htm` | 只读文档预览（不执行外联脚本；完整交互可一键浏览器打开） |
| **光栅图片** | `.png`、`.jpg` / `.jpeg` / `.jpe` / `.jfif`、`.gif`、`.webp`、`.bmp`、`.ico` | 内置原生图片查看器 |
| **代码与纯文本** | 常见编程语言、`.toml`、`.yaml`、`.txt` 等 | 本地语法高亮文本编辑 |
| **PDF 文档** | `.pdf` | macOS 和 Windows 可在窗格内逐页预览。Linux 请用系统阅读器打开。 |
| **其他二进制文件** | 音视频、压缩包等 | 提示或调用系统默认应用打开 |

> [!TIP]
> 关于各类预览模式的快捷键与分屏对照工作流，参见[参考资料与多格式预览](./file-previews.md)。

## 延伸阅读

- [自动保存、恢复与外部冲突](./autosave-and-conflicts.md)
- [导出与云盘 / Git 协同](./export-and-sync.md)
- [参考资料与多格式预览](./file-previews.md)
- [设置总览与配置文件](../customization/settings-and-config.md)
- [常见问题排查](../guides/troubleshooting.md)
