# 版本维护与官方发布手册

社区包的登记、更新和撤回都在 [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) 处理。官方包、翻译和打包工具在 [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 维护。

## 社区扩展生命周期规范

| 场景 | 操作要求 |
| --- | --- |
| 发布新版本 | 文件内容或下载位置改变时，递增版本并发布新附件。在原 `plugins/<id>.json` 中更新版本、标签、文件名及 SHA-256。保留原仓库和旧附件。 |
| 撤回条目 | 在同一个 PR 中删除 `plugins/<id>.json`，把 ID 追加到 `withdrawn.json`，说明原因并确认发布者身份。撤回的 ID 不能复用，已安装的副本仍会保留。 |
| **弃用与替代** | 建议在撤下前或同时，在原扩展仓库的 `README.md` 与最新 Release 说明中清晰标注弃用状态与推荐替代方案。 |
| **仓库改名或维护权转交** | `scripts/catalog.py` 默认阻止变更已收录扩展的 `repository` 字段。合法的仓库迁移或维护权转交须由原维护者公开确认，并经目录维护者人工审核后方可更新基准。 |
| **安全紧急下架** | 若发现恶意行为、严重安全漏洞、侵权或危及宿主安全，维护者可直接移除登记并在对应 Issue / PR 中留档说明。 |

> [!NOTE]
> 扩展目录最多收录 `1,000` 个唯一 ID 的扩展。`summary` 中 `en` 与 `zh` 简介均须控制在 `1–240` 个可打印字符内。

## 官方扩展发布流程（维护者）

官方扩展位于 `plinth-extensions/plugins/`。合并后，工作流会根据当前稳定版校验并发布兼容的资源包，下载复核成功后写入 `releases/`。语言包在桌面稳定版发布并通过验证后单独生成。

扩展目录按小时同步。核对 `official.rev` 和 `index.json` 中的版本、摘要。

## 官方语言包与翻译基准同步

内置语言为简体中文和英文。其他 12 个官方语言包的源文件在 `plinth-extensions/plugins/language-<tag>/ui/main.ftl`。

当 Plinth 主仓新增、修改或删除内置 Fluent 词条及变量时，按以下步骤同步：

```sh
export EXT=../plinth-extensions

# 1. 从 Plinth 主仓导出最新翻译基准
cargo test --locked -p plinth-i18n --lib
cargo run --locked -p plinth-i18n --example translation-baseline -- "$EXT/translations/baseline.json"

# 2. 在扩展仓库对比新旧基准差异
cd "$EXT"
git show HEAD:translations/baseline.json > .venv/previous.json
.venv/bin/python scripts/translations.py --diff .venv/previous.json
```

3. 重点检查**参数增减**（例如某条消息去掉或新增了 `{ $platform }`）以及宿主保留键变动；更新受影响的官方语言包并递增版本号。
4. 在 `plinth-extensions` 中运行上面的校验和打包步骤。确认稳定版发布工作流比较了对应标签导出的词条，并核对发布记录和扩展目录。详见[官方发布流程](https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/zh-CN/catalog.md)。

## 延伸阅读

- [校验、打包与上架商店](./publishing.md)
- [界面语言包（localizations）](./contributes/language-packs.md)
- [开源贡献与源码构建](./contributing.md)
