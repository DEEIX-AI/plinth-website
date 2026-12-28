# 命令行与 URI 协议

如果你平时在终端里管理 Git 仓库、写脚本或浏览项目文档，可以直接通过 `plinth` 命令或 `plinth://` 链接把文件夹、特定行号或标准输入流送到 Plinth 中打开。

## 配置命令行入口

- **macOS**：前往 **设置 → 通用** 点击安装启动器命令（`plinth`），安装后即可在任意终端直接调用。
- **Windows / Linux**：确保安装包所在的执行目录已加入系统 `PATH`。也可直接用完整可执行文件路径调用；源码构建后可执行文件位于 `target/debug/plinth` 或 `target/release/plinth`。

运行 `plinth --help` 或 `plinth --version` 即可验证入口是否就绪。

## 打开文件、目录与标准输入

| 命令示例 | 作用说明 |
| --- | --- |
| `plinth .` | 在 Plinth 中打开当前目录作为工作区 |
| `plinth notes/draft.md` | 打开指定文件（可为相对路径或绝对路径） |
| `plinth notes/draft.md:42` | 打开文件并跳转到第 42 行（行号从 1 起） |
| `plinth notes/draft.md:42:12` | 打开文件并跳转到第 42 行第 12 列（列号从 1 起） |
| `git diff \| plinth -` | 从标准输入（stdin）读取文本并打开为临时阅读视图 |
| `plinth --wait draft.md` | 打开文件并阻塞等待该标签页关闭后退出 |
| `plinth --new-instance .` | 强制启动独立的全新应用实例与窗口 |
| `plinth -- mv` | 用 `--` 转义与子命令同名的文件名（也可用 `plinth ./mv`） |

### 设为 Git 默认提交编辑器

```sh
export EDITOR="plinth --wait"
```

使用 `--wait`（或 `-w`）与 `-` 读取标准输入时，Plinth 会进入一次性临时打开模式：**不恢复上次的窗口现场，也不覆盖已保存的窗口现场记录**。

## 工作区与安全移动子命令

| 子命令 | 作用与注意事项 |
| --- | --- |
| `plinth open notes/draft.md:12:3` | 显式打开已存在的文件或目录 |
| `plinth workspaces` | 列出已注册工作区（每行含活动标记 `*`、ID、名称与路径） |
| `plinth workspaces "My Notes"` | 按名称打开已注册工作区；若存在重名请改传工作区 ID |
| `plinth config path` | 打印当前用户配置文件 `config.json` 路径（不修改任何文件） |
| `plinth mv --dry-run old.md new.md` | **先预览**：输出将移动的路径与受影响的链接总数，磁盘文件零改动 |
| `plinth mv old.md new.md` | 正式移动单个文件，并同步更新当前目录树内的相对 Markdown 链接与 `[[WikiLinks]]` |

### `plinth mv` 的安全边界

- 必须在工作区根目录运行，且源路径与目标路径均需位于当前目录树内。
- 目标已存在文件或涉及符号链接时会受保护拒写。
- 会跳过 `.gitignore` 及工作区排除规则忽略的文件；有歧义的短双链会保守保留，必要时补全路径。
- 执行前请先保存已打开的笔记；若扫描期间有文件被并发改写，Plinth 会报告被跳过的重写文件，请先核查后再重试。

## `plinth://` URI 协议

支持从其他工具、书签、脚本或笔记里直接通过 URI 唤起指定文件和位置：

```text
plinth://file/<绝对路径>[:行[:列]]
```

示例：

- macOS / Linux：`plinth://file/Users/name/Notes/plan.md:24:5`
- Windows：`plinth://file/C:/Notes/plan.md:24`

路径按百分号编码（UTF-8）解码，查询参数（`?`）与片段（`#`）会被忽略；相对路径或无效编码会被拒绝。

## 延伸阅读

- [安装与更新](../getting-started/install.md)
- [内置终端与外部 AI 协同](./terminal-and-ai.md)
- [链接与双链](../writing/links.md)
