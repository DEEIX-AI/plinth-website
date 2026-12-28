# 快速上手

这次先写一份旅行清单，再把它连到行程笔记。完成后，你能在电脑上找到两个独立的 Markdown 文件。还没安装的话，先看[安装与更新](./install.md)。

## 选一个保存位置

在电脑上建一个空文件夹 `旅行`，从 Plinth 的起始页选择「打开文件夹」，选中它。以后直接打开这个文件夹，就能继续写。

如果你已经有[一组笔记](./migrating.md)，可以直接打开它们所在的目录。如果选择「新建工作区」，Plinth 会在本机的 `workspaces/` 下创建文件夹。

![工作区起始页提供统一搜索、新建笔记、打开文件夹与最近打开列表](../assets/home.png)

## 写一份清单

在左侧文件树中新建 `清单.md`。把下面几行粘贴到空白笔记，按 `⌘S`（Windows 和 Linux 用 `Ctrl+S`）保存。

```markdown
# 周末出发

- [ ] 充电器
- [ ] 雨伞
```

勾选一项，再切换到[源码模式](../writing/live-preview.md)。你会看到这一行开头的 `[ ]` 变成了 `[x]`。保存后，其他文本编辑器也能读到这次修改。

![实时排版视图中边写边看标题、列表与图文效果](../assets/md-write.png)

## 把两篇笔记连起来

在同一个文件夹里新建 `行程.md`，输入 `出发前看一下[清单](清单.md)。` 并保存。按[链接指南](../writing/links.md)里的方式打开「清单」，看看刚才勾选的项目还在不在。

## 我的文件在哪里？

在[命令面板](../interface/command-palette.md)搜索「在目录中显示当前文件」。打开 `旅行` 文件夹，你应该能看到这两个文件。

```text
旅行/
├── 行程.md
└── 清单.md
```

想把笔记带到另一台电脑？复制整个 `旅行` 文件夹，保留两个文件的相对位置。以后添加图片，也要带上图片所在的文件夹。内置工作区和设置的位置见[笔记与应用数据目录树](../workspace/data-and-backups.md)。

## 接下来

- [插入一张照片](../writing/images.md)
- [在整个文件夹里搜索](../workspace/search-and-replace.md)
- [导出一份 PDF](../workspace/export-and-sync.md)
- [找回没有保存的草稿](../workspace/autosave-and-conflicts.md)
- [查看常用快捷键](../customization/shortcuts.md)
