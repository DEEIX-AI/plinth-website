# 界面语言包（`localizations`）

Plinth 使用 Mozilla **Fluent（`.ftl`）** 文件管理界面文案。**简体中文**与**英文**已内置无需安装；其余 **12 种官方语言包**以声明式纯资源扩展形式维护在 [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 并通过目录分发。

> [!IMPORTANT]
> **安全不变量**：语言包严禁声明权限或混用其他贡献类型。涉及永久删除、备份恢复、扩展安装与移除等高风险确认弹窗始终使用宿主内置可信文案，无法被外部语言包覆盖。

## 1. 清单结构（`plugin.json`）

每个语言包必须只包含**单个 BCP 47 语言标签**，并使用该语言的自称作为 `name`：

```json
{
  "$schema": "https://raw.githubusercontent.com/DEEIX-AI/plinth-extensions/main/schemas/plugin.schema.json",
  "id": "example.fr",
  "name": "Français",
  "version": "1.0.0",
  "contributes": {
    "localizations": [
      { "locale": "fr-FR", "name": "Français", "dir": "ui" }
    ]
  }
}
```

官方语言包目录 `official/language-<BCP47>/` 内严格只包含以下三个文件：

```text
official/language-fr-FR/
├── plugin.json     # id 必须为 plinth.locale-fr-fr
├── listing.json    # 仅用于商店索引元信息，不打入发行 ZIP
└── ui/
    └── main.ftl    # UTF-8 编码的 Fluent 翻译文件
```

## 2. 编写 Fluent 译文（`ui/main.ftl`）

对照 Plinth 主仓库 `crates/plinth-i18n/locales/en-US/` 或扩展仓库 `translations/baseline.json` 保留原始键名与变量占位符：

```ftl
common-save = Enregistrer
settings-title = Réglages
settings-theme-removed = Thème { $id } supprimé
```

核心校验规则：

- **允许部分翻译**：只需包含已翻译的词条；缺失或格式化失败的词条会自动回退到内置英文。
- **占位符必须完全一致**：若内置英文词条只声明了 `{ $version }`，多写 `{ $platform }` 或遗漏 `{ $version }` 会**直接阻止安装与更新**。
- **禁止重复键，须为合法 UTF-8 与 Fluent 语法**。
- **扩展自身元信息本地化**：扩展卡片上的标题与简介请单独使用 `locales/<tag>.json`，不要写入 `ui/main.ftl`。

## 3. 在 `plinth-extensions` 检查覆盖率与差异

```sh
cd plinth-extensions
python3 -m venv .venv
.venv/bin/python -m pip install --require-hashes -r translations/requirements.txt

# 查看全部 12 个官方语言包的覆盖率与错误
.venv/bin/python scripts/translations.py --coverage

# 运行全部单元测试与目录构建检查
.venv/bin/python -m unittest discover -s scripts
.venv/bin/python scripts/catalog.py
```

若本机有 Plinth 源码，也可以运行 `cargo xtask plugin check` 查看单个语言包的 `translated`、`total` 与 `unknown`（拼写错误或已废弃的键）。

## 4. 全部 12 种官方语言包

唯一编辑入口为 `DEEIX-AI/plinth-extensions/official/language-<tag>/ui/main.ftl`：

`zh-TW`、`ja-JP`、`ko-KR`、`de-DE`、`fr-FR`、`es-ES`、`pt-BR`、`it-IT`、`nl-NL`、`pl-PL`、`sv-SE`、`hi-IN`

每次修改官方语言包都必须递增 `plugin.json` 中的 `version`。PR 合入 `main` 后，CI 会自动打包发布新的 Release ZIP 并刷新 `index.json`。

## 5. 切换与回退行为

- **跟随系统**：按系统语言偏好自动匹配已安装且启用的语言包。
- **手动选择**：按扩展 ID 与语言标签持久保存；在 macOS 上菜单栏与 Dock 菜单实时刷新生效。
- **停用或移除**：立即优雅回退到内置语言；重新启用同一包后可恢复之前的选择。
- **切回内置语言**：清除外部语言偏好。

## 延伸阅读

- **可直接参考的官方示例**：[official/language-ja-JP](https://github.com/DEEIX-AI/plinth-extensions/tree/main/official/language-ja-JP) · [official/language-fr-FR](https://github.com/DEEIX-AI/plinth-extensions/tree/main/official/language-fr-FR) · [语言包维护说明](https://github.com/DEEIX-AI/plinth-extensions/blob/main/translations/README.md)
- [版本维护与官方发布手册](../maintenance.md)（含同步 `baseline.json` 基准命令）
- [扩展商店与语言包（用户指南）](../../customization/extensions.md)
- [安全与纯资源模型](../permissions-and-security.md)
