# 扩展总览

Plinth 的扩展系统支持你**无需克隆主仓库、无需安装 Rust 工具链**，就能制作**配色与排版主题**、**样式覆盖层**、**文件图标主题**与**界面语言包**，并通过 [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 目录分发给所有用户。

> [!NOTE]
> 所有扩展 JSON Schema、可直接复制的开发模板以及免编译校验打包脚本都维护在 [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions)：
> - [plugin.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/plugin.schema.json) — 扩展清单 Schema
> - [theme-v1.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/theme-v1.schema.json) — 主题清单 v1 Schema
> - [registration.schema.json](https://github.com/DEEIX-AI/plinth-extensions/blob/main/schemas/registration.schema.json) — 商店登记文件 Schema

## 纯资源架构

Plinth 扩展统一为**声明式纯资源包**——只包含 JSON、TOML、SVG/PNG 和 Fluent `.ftl` 等静态声明与素材，**不包含可执行代码，也不申请进程权限**。桌面端默认启用资源扩展，用户可直接从 **设置 → 通用 → 显示语言**、**设置 → 外观** 与 **设置 → 扩展** 浏览并应用语言、主题与图标。

| 贡献点 | 用途 | 指南 |
| --- | --- | --- |
| `themes` | 配色与排版主题（`theme.toml` 或 JSONC 配色） | [主题扩展（themes）](./contributes/themes.md) |
| `styleOverlays` | 叠加在当前主题之上的声明式样式覆盖层 TOML | [主题扩展（themes）](./contributes/themes.md) |
| `iconThemes` | 侧栏文件树的自定义 SVG / PNG 文件图标 | [文件图标主题（iconThemes）](./contributes/icon-themes.md) |
| `localizations` | 独立单语 Fluent `.ftl` 界面语言包 | [界面语言包（localizations）](./contributes/language-packs.md) |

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
