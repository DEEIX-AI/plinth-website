# 写作模板与右侧栏

> [!NOTE]
> 此功能计划用于 Plinth 0.1.4。0.1.3 不支持扩展提供的模板和面板。发布前，请在带有此功能的桌面开发版中试装。

每个模板在命令面板中提供一条插入命令。还可以把常用命令放在右侧栏。两种入口使用同一份 Markdown 文件。

## 创建一个日期标题

新建 `notes/` 目录，放入非空的 `README.md` 和 `LICENSE`，分别说明用途和授权。将下列清单保存为 `notes/plugin.json`。

```json
{
  "id": "example.notes",
  "name": "笔记工具",
  "version": "1.0.0",
  "contributes": {
    "templates": [
      {
        "id": "date",
        "title": "插入日期标题",
        "path": "date.md"
      }
    ],
    "panels": [
      {
        "id": "notes",
        "title": "笔记工具",
        "actions": [
          "date"
        ]
      }
    ]
  }
}
```

将下面的内容保存为同一目录下的 `date.md`。

```markdown
## {{date}}

{{cursor}}
```

## 试装与验证

在 [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 根目录运行以下命令，替换示例路径。ZIP 应放在源目录外。

```sh
python3 scripts/check.py /path/to/notes --pack /path/to/notes.zip
```

1. 打开 **设置 → 扩展 → 手动安装**，选择 ZIP，核对命令和面板后确认安装并启用。
2. 打开可编辑的本地 Markdown 笔记，在空行按 **F1**，搜索 **插入日期标题**。确认插入当天日期，光标在标题下方。撤销一次，原文应恢复。
3. 再按 **F1**，搜索 **打开笔记工具**，从右侧栏执行相同操作。两种入口应得到相同结果。
4. 停用扩展，确认命令和面板消失，已插入的标题仍在笔记里。

## 清单约束

- `templates` 可列出 1–256 个模板。每个 `id` 在包内唯一，路径指向不超过 1 MiB 的 UTF-8 `.md` 或 `.markdown` 文件。模板必须有正文或文档属性，不能只写空白和 `{{cursor}}`。
- 只需命令面板时，省略整个 `panels` 字段。每个包最多声明一个原生面板。`actions` 按展示顺序引用本包的模板 ID，至少一项，不能重复。它不能运行脚本或调用其他扩展。
- 标题为 1–80 个字符的单行文字。可选的面板说明 `description` 最多 240 个字符。需要多语言标签时，在标题中使用 `%key%`，并在 [本地化表](../manifest.md) 中提供译文。
- 商店将模板与面板一并归入「写作模板」。`example.*` 仅供本地试装。正式投稿时使用自己的 ID 和内容，等支持此功能的稳定版发布后，用 `--min-plinth` 指定已验证的最低兼容版本，见[打包与上架](../publishing.md)。

[用户操作与故障排查](../../customization/extensions.md) · [官方提示块源码](https://github.com/DEEIX-AI/plinth-extensions/tree/main/official/callouts)
