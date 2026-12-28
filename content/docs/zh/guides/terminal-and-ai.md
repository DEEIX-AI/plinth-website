# 内置终端与外部 AI 协同

Plinth 把内置终端与本地文件监听结合在一起，让你可以顺畅地和 Git、构建脚本、Claude Code、Codex、Cursor 或任意外部编辑器共用同一份纯文本文件夹。

## 内置终端

Plinth 集成了基于 `plinth-pty` 的原生终端，适合写技术文档或管理仓库时就地运行命令：

- **唤出入口**：通过命令面板搜索「终端」或使用对应快捷键打开 / 收起终端面板。
- **工作目录**：自动跟随当前打开的工作区根目录。
- **常见用途**：运行 `git status` / `git diff` / `git commit`、执行 `plinth mv --dry-run`、校验自己开发的扩展包 `python3 scripts/check.py`、运行静态站点预览等。

> [!NOTE]
> 内置终端依赖随桌面安装包一起分发的 `plinth-pty` 辅助组件。若为从源码自行构建，请一并编译：
> `cargo build --locked -p plinth -p plinth-pty`

## 与 AI 助手和外部编辑器协同

不需要安装任何插件、MCP 服务、Hook 或专用技能——**直接让外部工具和 Plinth 打开同一个文件夹即可协作**。

### 推荐工作流

1. 在 Plinth 里打开你的文档文件夹，同时在 Claude Code、Codex、Cursor 或 VS Code 中打开同一目录。
2. 外部工具直接使用常规的文件读写与搜索工具操作 `.md` 文件。
3. Plinth 会监听磁盘变化：
   - **你没有未保存编辑时**：自动刷新显示外部修改后的最新内容。
   - **你同时有未保存编辑时**：触发[外部冲突对比](../workspace/autosave-and-conflicts.md)，由你决定保留哪一版或核对合并。
4. 需要重命名或搬迁笔记文件时，可在终端让外部工具或自己调用 `plinth mv --dry-run old.md new.md` 查看受影响链接，再正式移动。

### 保持文档干净的约定

- **保存先行**：在让 AI 或批量脚本改写正在打开的笔记前，先按 `⌘S` 保存当前修改，能最大程度避免冲突提示。
- **不污染正文与属性**：请保持 `.md` 正文与 YAML Frontmatter 中不写入任何追踪标记。
- **不改动配置目录**：让自动化工具专注编辑你的笔记文件，不要随意改写 Plinth 用户配置目录或已有隐藏文件夹。

## 常见命令配合示例

```sh
# 列出并打开指定工作区
plinth workspaces
plinth workspaces "Product Docs"

# 从 AI 或脚本输出中直接跳到对应行审校
plinth open docs/design.md:88:1

# 在终端预览将某篇笔记归档会影响多少条双链
plinth mv --dry-run inbox/draft.md archive/2026-draft.md
```

## 延伸阅读

- [命令行与 URI 协议](./command-line.md)
- [自动保存、恢复与外部冲突](../workspace/autosave-and-conflicts.md)
- [导出与云盘 / Git 协同](../workspace/export-and-sync.md)
