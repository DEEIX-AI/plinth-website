# 扩展总览

在 [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 校验和打包扩展。将 ZIP 发布到作者自己的 GitHub Release，再向 [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) 提交登记文件。官方语言包和官方扩展仍由扩展仓库维护。

> [!NOTE]
> 0.1.3 沿用官方目录。计划在 0.1.4 提供的写作模板和原生面板目前只能在兼容的桌面开发版试装。按用途选择规范。
> - [plugin.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/plugin.schema.json) — 扩展清单 Schema
> - [theme-v1.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v1.schema.json) — 主题清单 v1 Schema
> - [registration.schema.json](https://github.com/DEEIX-AI/plinth-registry/blob/main/schemas/registration.schema.json) — 商店登记文件 Schema

## 纯资源架构

扩展用清单声明资源和操作，由 Plinth 负责界面与编辑。扩展不能运行代码、申请进程权限或任意修改笔记。

| 贡献点 | 用途 | 指南 |
| --- | --- | --- |
| `themes` | 配色与排版主题（`theme.toml` 或 JSONC 配色） | [主题扩展（themes）](./contributes/themes.md) |
| `styleOverlays` | 叠加在当前主题之上的声明式样式覆盖层 TOML | [主题扩展（themes）](./contributes/themes.md) |
| `iconThemes` | 侧栏文件树的自定义 SVG / PNG 文件图标 | [文件图标主题（iconThemes）](./contributes/icon-themes.md) |
| `localizations` | 独立单语 Fluent `.ftl` 界面语言包 | [界面语言包（localizations）](./contributes/language-packs.md) |
| `templates` | 每个 Markdown 模板生成一条插入命令（0.1.4 预览） | [写作模板](./contributes/templates.md) |
| `panels` | 可选的原生右侧栏面板，引用同包模板（0.1.4 预览） | [右侧栏](./contributes/templates.md) |

完整准入规则参见[安全与纯资源模型](./permissions-and-security.md)。

## 文档导航

### 通用参考

- [快速上手：开发第一个扩展](./quick-start.md) — 零 Rust 走完复制模板、校验打包、本地试装到提交目录 PR 的全过程
- [清单规范（plugin.json）](./manifest.md) — `plugin.json` 字段定义与贡献点总览
- [编写配色与排版主题（theme.toml）](./custom-themes.md) — `theme.toml` v1 入门、明暗双色、版式与示例
- [主题清单与配色 Token 速查（theme.toml）](./theme-tokens.md) — 完整字段清单、合法范围与 WCAG 对比度门槛
- [安全与纯资源模型](./permissions-and-security.md) — 整包资源准入、归档安全限制与目录审核规则
- [校验、打包与上架商店](./publishing.md) — `scripts/check.py`、归档上限、Release 与 `registry/<id>.json` PR
- [版本维护与官方发布手册](./maintenance.md) — 版本递增、撤下弃用、仓库迁移与官方发布流水线
- [开源贡献与源码构建](./contributing.md) — GPL-3.0 协议、源码编译、隔离测试与 Issue 规范

### 贡献点

- [文件图标主题（iconThemes）](./contributes/icon-themes.md)
- [界面语言包（localizations）](./contributes/language-packs.md)
- [主题扩展（themes）](./contributes/themes.md)

## 现成示例

`DEEIX-AI/plinth-extensions/examples/` 提供了可直接复制改造的参考包：

| 目录 | 演示内容 |
| --- | --- |
| `examples/plugins/warm-paper/` | 标准 `plugin.json` + `theme.toml` 主题扩展（推荐上架模板） |
| `examples/plugins/notebook/` | 以 `plugin.json` 包装的 JSONC 配色主题（`lake.json`） |
| `examples/themes/plinth.ash/` | 明暗自适应纯本地主题（`color_scheme = "auto"`） |
| `examples/themes/plinth.han/` | 单模式中文排版纯本地主题（`color_scheme = "light"`） |

## 延伸阅读

- [快速上手：开发第一个扩展](./quick-start.md)
- [清单规范（plugin.json）](./manifest.md)
- [扩展商店与语言包（用户指南）](../customization/extensions.md)
