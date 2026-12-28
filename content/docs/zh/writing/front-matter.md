# YAML 笔记属性

在 Markdown 文件最顶部用一对 `---` 包裹的 YAML 元数据称为 **Front Matter（笔记属性）**，常用于记录标题、日期、标签、别名或静态博客配置字段。

## 基本语法示例

```yaml
---
title: Plinth 写作工作流
date: 2026-12-21
tags:
  - markdown
  - workflow
aliases:
  - 写作流程
draft: false
---
```

## 属性面板的展示方式

在实时排版视图中，Plinth 会把 YAML 属性渲染为顶部结构化的笔记属性面板，并**默认折叠收起**以保持正文清爽：

- 点击属性面板标题行即可展开查看或修改各个字段。
- 修改字段时会尽量保持原有的键顺序与无关字段格式，避免对 Git 仓库造成无意义的 diff 噪音。
- 切换源码模式（`⌘/`）即可直接编辑原始 YAML 文本。

![文档顶部的 YAML 笔记属性面板以清晰键值对呈现元数据](../assets/md-yaml.png)

## 保护与兼容规则

- **不触发自动替换**：YAML Front Matter 属于保护区域，中英文自动空格、智能引号、智能破折号、自动配对与英文拼写检查都会自动跳过它。
- **不写入追踪字段**：Plinth 绝不会往你的 YAML Front Matter 里自动塞入任何私有属性或追踪标记。
- **兼容 Obsidian / Hugo / Jekyll / Astro**：无论你原本使用 `tags`、`aliases`、`categories`、`description` 还是自定义嵌套对象，Plinth 都原样保留。

## 导出时保留或剥离 Front Matter

向公众号、知乎、邮件或不支持 YAML 属性头的平台导出纯 Markdown 时，可在「设置 → 导出」中关闭「保留 YAML 属性头」（配置项 `export.markdownFrontMatter: false`），导出时即可一键剥离顶部的 `---` 元数据块，而不会影响磁盘上的原稿。

## 常见问题

- **顶栏横线被当成了分隔线**：YAML 属性必须从文档**第 1 行第 1 列**的 `---` 开始，前面不能有多余空行。
- **含冒号或井号的字符串报错**：如果值里包含 `: ` 或 `#`，请用双引号包裹（例如 `title: "笔记：第一部分"`）。

## 延伸阅读

- [Markdown 语法指南](./markdown.md)
- [从 Obsidian 或 Typora 迁过来](../getting-started/migrating.md)
- [导出与云盘 / Git 协同](../workspace/export-and-sync.md)
