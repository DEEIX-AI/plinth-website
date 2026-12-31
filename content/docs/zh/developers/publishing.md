# 校验、打包与上架商店

使用 Python 3.11 及以上版本和 [plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 的工具打包。把 ZIP 附在自己的 GitHub Release 上，向 [plinth-registry](https://github.com/DEEIX-AI/plinth-registry) 提交登记文件。

## 1. 本地校验与打包

在 `plinth-extensions` 仓库根目录运行：

```sh
python3 scripts/check.py /path/to/warm-paper --pack /path/to/warm-paper.zip
```

命令会输出：

- 各项校验的通过/失败结果
- 可复现 ZIP 压缩包路径
- 64 位小写十六进制 **SHA-256 摘要**
- 可投稿的社区扩展还会生成 `registry/<id>.json` 草稿。请补全仓库名、双语简介和已测试的最低兼容版本。

`example.*` 仅限本地测试，`plinth.*` 由官方保留。写作模板与面板计划在 0.1.4 支持，0.1.3 无法加载。发布前先在开发版本地试装。等兼容的稳定版发布并验证后，再在打包命令后加 `--min-plinth VERSION`，将 `VERSION` 替换为测试过的最低兼容版本。缺少此选项时，模板包只生成 ZIP 和摘要。

## 2. ZIP 归档与包体积限制

上传前请检查压缩包。目录仓库会再次核对发布附件和清单。

| 约束项 | 限制 |
| --- | --- |
| **压缩包体积** | ≤ `40 MiB` |
| **解压总大小** | ≤ `20 MiB` |
| **条目总数** | ≤ `4,096` 项 |
| **`plugin.json`** | 必须位于归档根目录，严格 JSON（无注释、无重复键、无尾随逗号），≤ `256 KiB` |
| **压缩方式** | 仅允许未加密的 `STORED` 或 `DEFLATED` 条目，且通过 CRC 完整性校验 |
| **禁止路径 / 条目** | 禁止符号链接、`.` 开头隐藏文件、空路径段、反斜杠 `\`、冒号 `:`、末尾空格或点，以及大小写冲突路径 |
| **必需文档** | 非语言包扩展必须包含 `README.md` 与 `LICENSE`（保留上游配色/字体许可证） |
| **官方语言包** | `official/language-<tag>/` 严格只允许 `plugin.json`、`listing.json` 与 `ui/main.ftl` |

> [!TIP]
> 打包脚本会固定条目时间戳与文件权限，相同源码重复打包得到的 ZIP 字节与 SHA-256 完全一致，便于核验。

## 3. 自动分类推导

无需手动填写分类——目录构建脚本会根据 `plugin.json` 中的 `contributes` 自动推导：

- `themes` / `styleOverlays` → `themes`
- `iconThemes` → `icons`
- `localizations` → `languages`
- `templates` / `panels` → [`templates`](./contributes/templates.md)（0.1.4 预览）

## 4. 目录审核标准与红线

提交到官方目录的扩展均需通过自动校验与维护者审核，提前自查可显著加快合入速度：

### 通用规则

- 只使用[清单规范](./manifest.md)支持的声明式贡献。禁止非空 `permissions`、嵌套插件清单、其他 ZIP、`examples/` 和 `testdata/`。
- **完全离线，禁止远程素材**：所有字体、图标、封面和资源都必须随包打包，不得在运行时请求外部资源链接。
- **无隐藏文件或符号链接**：排除 `.DS_Store`、`.git`、隐藏配置文件、符号链接与特殊文件。
- **文档与许可证齐全**：非语言包扩展必须提供清晰的 `README.md` 与 `LICENSE`（保留上游配色、字体或图标的许可与署名）。
- **禁止私密数据与密钥**：严禁夹带个人信息、API Key、令牌或埋点脚本。

### 分类质量要求

- **主题扩展（`themes`、`styleOverlays`）**：核对明暗模式下的正文与交互控件对比度（有主仓源码时可运行 `cargo xtask theme check <dir> --json`，见[主题清单与配色 Token 速查](./theme-tokens.md)）。建议附带 `cover.webp`，并在 `[palette]` 提供六个不透明六位十六进制 RGB 色值以自动生成 `themePreview`。
- **文件图标主题（`iconThemes`）**：SVG 须为独立矢量文件，禁止 `<script>`、`foreignObject`、嵌套位图与 `<use>`；单图标 ≤ `256 KiB`，PNG 单边 ≤ `1,024 px`。
- **界面语言包（`localizations`）**：须为独立单语包，不得混用其他贡献类型。Fluent 占位符（如 `{ $version }`）必须与内置英文基准完全一致。

## 5. 提交目录 Pull Request

1. 将扩展源码推送到你自己的**公开 GitHub 仓库**。
2. 创建与 `plugin.json` 中 `version` 一致的 GitHub Release（例如标签 `v1.0.0`），并上传 `warm-paper.zip` 作为附件。
3. Fork [plinth-registry](https://github.com/DEEIX-AI/plinth-registry)，仅新增 `registry/<id>.json`。按[登记规范](https://github.com/DEEIX-AI/plinth-registry/blob/main/schemas/registration.schema.json)替换下方示例字段，包括附件的实际 SHA-256。

```json
{
  "id": "yourname.warm-paper",
  "version": "1.0.0",
  "repository": "yourname/warm-paper",
  "tag": "v1.0.0",
  "asset": "warm-paper.zip",
  "sha256": "<64 位小写十六进制 SHA-256>",
  "minPlinth": "0.1.3",
  "summary": {
    "en": "Warm paper-inspired reading theme with light and dark palettes.",
    "zh": "温暖纸张风格的读写主题，内置浅色与深色两套配色。"
  }
}
```

4. 对照[投稿要求](https://github.com/DEEIX-AI/plinth-registry/blob/main/CONTRIBUTING.md)提交 PR。目录只登记发布信息，源码和 ZIP 留在作者仓库。
5. 由工作流更新 `index.json` 和 `official.rev`。0.1.3 仅读取官方目录，无法通过商店发现新登记的社区条目。

## 6. 常见校验失败与退回原因

| 错误 / 退回原因 | 原因与修复方式 |
| --- | --- |
| `strict JSON` / 重复键 | `plugin.json` 含注释、尾随逗号或重复键——请改为严格标准 JSON |
| `SHA-256 mismatch` | 核对下载的 ZIP 和本地已验证的原件。若登记值填错，修正登记文件。若附件内容需要变更，发布新版本，保留原附件 |
| `Missing README.md / LICENSE` | 非语言包扩展缺少必需文档——补齐文件、递增版本号后重新打包 |
| 误改生成文件 | 从 PR 中移除 `index.json` 和 `official.rev` 的改动，保留登记文件 |
| `repository changed` | 已收录扩展默认禁止变更 `repository`；合法迁移须原维护者公开确认并经人工审核（见[版本维护与官方发布手册](./maintenance.md)） |
| `id already exists` / `plinth.*` | ID 冲突或违规使用官方保留前缀 `plinth.*` |
| 覆盖已发布的 Release 附件 | 只要包内容字节变动就必须递增 SemVer 版本号并发布新 Release，禁止覆盖旧附件 |
| 对比度或占位符校验失败 | 主题正文/控件对比度低于门槛，或语言包 Fluent 变量与基准不一致 |

> [!NOTE]
> 自动化检查（`catalog.py`、`translations.py`、`unittest`）仅验证结构、摘要与基准规则，不代表已通过许可证人工审批。

## 延伸阅读

- [主题清单与配色 Token 速查（theme.toml）](./theme-tokens.md)
- [版本维护与官方发布手册](./maintenance.md)
- [安全与纯资源模型](./permissions-and-security.md)
- [快速上手：开发第一个扩展](./quick-start.md)
