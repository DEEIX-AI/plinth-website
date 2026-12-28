# 链接与双链

Plinth 同时支持标准 Markdown 链接（内联与引用式）、外部网址以及 Obsidian 风格的 `[[WikiLinks]]` 双链，并在移动或重命名文件时尽量自动维护工作区内的引用完整性。

## 标准 Markdown 链接

```markdown
[Plinth 官网](https://plinthwrite.com)
[快速上手](../getting-started/quick-start.md)
[跳转到小节](#标题锚点)
```

- **插入快捷键**：按 `⌘K`（Windows / Linux：`Ctrl+K`）快速插入或包裹链接。
- **选中文字直接粘贴网址**：先选中「官方文档」，再按 `⌘V` 粘贴 `https://plinthwrite.com`，会自动包裹为 `[官方文档](https://plinthwrite.com)`。
- **引用式链接**：支持将较长的链接集中放到文末，保持正文清爽：

```markdown
详情参见 [Plinth 扩展仓库][ext]。

[ext]: https://github.com/DEEIX-AI/plinth-extensions
```

## `[[WikiLinks]]` 双链

如果你习惯像 Obsidian 一样以笔记名互链，Plinth 原生兼容以下写法：

| 写法 | 作用 |
| --- | --- |
| `[[笔记名称]]` | 链接到工作区内的同名笔记 |
| `[[笔记名称\|显示文字]]` | 自定义显示别名 |
| `[[folder/笔记名称]]` | 存在重名笔记时用相对路径消除歧义 |
| `[[笔记名称#二级标题]]` | 跳转到目标笔记的指定标题锚点 |
| `[[#当前页小节]]` | 跳转到本文内的指定标题 |

输入 `[[` 后会弹出工作区笔记候选补全框，继续键入标题关键词回车即可插入。

## 点击跳转与反向链接

- **点击跳转与同名消歧**：直接点击或按住 `⌘`（Windows / Linux：`Ctrl`）单击链接，即可跳转到目标文档或用系统默认浏览器打开外部网址。若短链接 `[[笔记]]` 在工作区内存在多个距离相近的候选文件，Plinth 会弹出**候选选择面板**由你明确挑选目标，不会猜错打开。
- **跨文档标题锚点**：跳转带有 `#标题` 的链接时，会自动滚动定位到对应标题位置。
- **查找引用**：Plinth 不在正文末尾追加侵入式的「引用此笔记」区块，如需查看引用关系，可使用全局搜索（`⇧⌘F`）检索目标笔记名或标题。

## 重命名与移动时自动更新链接

当你在 Plinth 文件树中重命名或移动一篇笔记（或者在终端运行 `plinth mv old.md new.md`）时：

- 工作区内的 **相对 Markdown 链接**、**引用式链接定义** 与 **`[[WikiLinks]]`** 会同步更新。
- 若遇到同名笔记导致短链接存在歧义，Plinth 会保守保留原链接以免误改；必要时会自动补全为相对路径。
- `.gitignore` 与 `files.exclude` 排除的目录不会被扫描改写。
- 终端中建议先运行 `plinth mv --dry-run old.md new.md` 预览受影响的链接数量，确认后再正式执行（详见[命令行与 URI 协议](../guides/command-line.md)）。

## 延伸阅读

- [图片与附件](./images.md)
- [从 Obsidian 或 Typora 迁过来](../getting-started/migrating.md)
- [工作区与文件管理](../workspace/folders-and-files.md)
- [命令行与 URI 协议](../guides/command-line.md)
