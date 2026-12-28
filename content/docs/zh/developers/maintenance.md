# 版本维护与官方发布手册

本指南说明社区扩展上架后的长期维护规范（版本升级、弃用、下架、仓库迁移），以及官方扩展与 12 个官方语言包的发布和基线同步流程。

## 社区扩展生命周期规范

| 场景 | 操作要求 |
| --- | --- |
| **发布新版本** | 只要包内容字节有任何变化就**必须递增 SemVer 版本**（`MAJOR.MINOR.PATCH`）。创建新的 GitHub Release 并上传新附件（**禁止覆盖旧 Release 附件**，禁止版本回退），再提 PR 更新 `registry/<id>.json` 中的 `version`、`tag`、`asset` 与 `sha256`。 |
| **主动撤下** | 提交 PR 删除 `registry/<id>.json` 并在 PR 说明中注明原因。撤下只会停止新用户发现与更新提示，**不会卸载用户本机已安装的副本**。 |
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
5. PR 合入 `main` 后，`.github/workflows/catalog.yml` 会依次运行 `validate` 和幂等 `publish`：
   - 为新版本创建 GitHub Release 并上传可复现 ZIP 附件。
   - 逐一核验已发布附件的 SHA-256 摘要。
   - 自动提交刷新后的 `index.json`。
6. 若刚上传附件后立即校验遇到短暂 GitHub Release CDN 404，直接在 Actions 中重新运行失败任务即可（`publish()` 为幂等实现）。

## 官方语言包与翻译基准同步

Plinth 内置 `en-US` 与 `zh-CN`，其余 12 个官方界面语言包全部通过 `DEEIX-AI/plinth-extensions` 在线目录分发，不再在主仓库随包内置离线快照。`official/language-<tag>/ui/main.ftl` 是它们的唯一编辑入口。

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
4. 在扩展仓库运行 `.venv/bin/python scripts/translations.py --coverage`、`.venv/bin/python -m unittest discover -s scripts` 与 `.venv/bin/python scripts/catalog.py`，合入 `main` 后由 CI 自动发布新版 ZIP 并刷新 `index.json`。

## 延伸阅读

- [校验、打包与上架商店](./publishing.md)
- [界面语言包（localizations）](./contributes/language-packs.md)
- [开源贡献与源码构建](./contributing.md)
