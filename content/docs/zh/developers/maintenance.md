# 版本维护与官方发布手册

社区包的登记、更新和撤回都在 [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) 处理。官方包、翻译和打包工具在 [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 维护。

## 社区扩展生命周期规范

| 场景 | 操作要求 |
| --- | --- |
| 发布新版本 | 文件内容或下载位置改变时，递增版本并发布新附件。在原 `registry/<id>.json` 中更新版本、标签、文件名及 SHA-256。保留原仓库和旧附件。 |
| 撤回条目 | 在同一个 PR 中删除 `registry/<id>.json`，把 ID 追加到 `withdrawn.json`，说明原因并确认发布者身份。撤回的 ID 不能复用，已安装的副本仍会保留。 |
| **弃用与替代** | 建议在撤下前或同时，在原扩展仓库的 `README.md` 与最新 Release 说明中清晰标注弃用状态与推荐替代方案。 |
| **仓库改名或维护权转交** | `scripts/catalog.py` 默认阻止变更已收录扩展的 `repository` 字段。合法的仓库迁移或维护权转交须由原维护者公开确认，并经目录维护者人工审核后方可更新基准。 |
| **安全紧急下架** | 若发现恶意行为、严重安全漏洞、侵权或危及宿主安全，维护者可直接移除登记并在对应 Issue / PR 中留档说明。 |

> [!NOTE]
> 扩展目录最多收录 `1,000` 个唯一 ID 的扩展。`summary` 中 `en` 与 `zh` 简介均须控制在 `1–240` 个可打印字符内。

## 官方扩展发布流程（维护者）

官方扩展位于 `DEEIX-AI/plinth-extensions/official/<目录>/`，其中 `listing.json` 仅供商店索引使用，**不会被打入发行 ZIP**。

1. 修改 `official/<目录>/` 内容，并递增 `plugin.json` 版本号。
2. 核对 `listing.json` 的 `en` / `zh` 简介精炼准确且符合长度要求。
3. 在扩展仓库本地运行完整校验套件：

```sh
.venv/bin/python scripts/translations.py --coverage
.venv/bin/python -m unittest discover -s scripts
.venv/bin/python scripts/catalog.py
```

4. 确认生成的 `dist/index.json` 符合预期，**不要把 `index.json` 提交进 PR**。
5. 普通合并保留上次核验的官方目录。工作流核验公开的桌面稳定版标签、语言基准和安装包后，才发布符合最低版本要求的资源并更新官方 `index.json`。
6. 核对 [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) 的下一轮同步。工作流按小时运行，也会在主分支变动或手动触发时运行。核验成功后，`official.rev` 记录所用的官方目录提交，`index.json` 包含官方和社区条目。

## 官方语言包与翻译基准同步

内置语言为简体中文和英文。其他 12 个官方语言包的源文件在 `plinth-extensions/official/language-<tag>/ui/main.ftl`。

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
4. 在 `plinth-extensions` 中运行上面的校验和打包步骤。确认稳定版发布工作流比较了对应标签导出的词条，并核对两个目录。详见[官方发布流程](https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/zh-CN/catalog.md)。

## 延伸阅读

- [校验、打包与上架商店](./publishing.md)
- [界面语言包（localizations）](./contributes/language-packs.md)
- [开源贡献与源码构建](./contributing.md)
