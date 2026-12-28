# 从 Obsidian 或 Typora 迁过来

如果手里已经有 `.md` 文件，直接打开所在文件夹就能读写。**在原目录里保存，会改动原文件。** 如果你只是想试试 Plinth，建议先用副本。

## 用一篇笔记试读

1. 等云盘下载完正文和附件。复制整个笔记文件夹，保留子目录结构。
2. 用「打开文件夹」选择副本的根目录。打开一篇带图片、内部链接和表格的笔记。
3. 跟随链接，确认同名笔记跳到了正确的那一篇。打开[源码模式](../writing/live-preview.md)，对照原文检查特殊语法。
4. 在副本里粘贴一张新图片，保存，再用原来的软件打开。检查图片位置和显示效果，必要时调整[附件设置](../writing/images.md)。

确认后再打开原目录。切换编辑器前先保存，等待同步完成。出现两份改动时，按[冲突处理指南](../workspace/autosave-and-conflicts.md)核对。

如果拿到的是 Notion 导出包或其他应用的专有备份，当前桌面正式版没有通用批量导入入口。可先从原应用导出 Markdown 和附件，解压后按上面的步骤检查。

## 从 Obsidian 过来

- **双链**。分别试试 `[[清单]]`、`[[清单|出发前检查]]` 和 `[[清单#证件]]`。如果库里有同名笔记，核对目标目录。详见[链接与双链](../writing/links.md)。
- **嵌入图片**。对照 `![[车票.png]]` 和 `![](图片/车票.png)`。遇到缺图，先确认附件已经下载到本机，再检查文件名与路径。
- **笔记属性**。在副本里修改一个[属性](../writing/front-matter.md)，保存后对比文件开头的 YAML，检查日期、标签和注释。
- **依赖插件的内容**。Plinth 不执行 Dataview 和 Templater。需要保留查询结果时，可先在原应用里另存一份静态表格。关系图谱和 `.canvas` 白板仍需在原应用中使用。

## 从 Typora 过来

1. 先检查图片。形如 `![](图片/车票.png)` 的链接依赖文件夹结构。使用绝对路径的图片换机后可能失效。
2. 用[源码模式](../writing/live-preview.md)检查换行和空段落，再对比[公式](../writing/math.md)和[表格](../writing/tables.md)的显示效果。
3. 如果习惯用 CSS 调整外观，在 Plinth 的[主题与排版设置](../customization/themes-and-typography.md)中重新选择字体和主题。Typora 的 CSS 主题不能直接载入。
4. 经常给别人发 PDF 时，先[导出](../workspace/export-and-sync.md)一份含长表格和图片的文档，检查分页。

## 延伸阅读

- [核心理念与文件安全](./philosophy.md)
- [Markdown 语法指南](../writing/markdown.md)
- [链接与双链](../writing/links.md)
- [笔记、设置与备份位置](../workspace/data-and-backups.md)
- [设置总览与配置文件](../customization/settings-and-config.md)
