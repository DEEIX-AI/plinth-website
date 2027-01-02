# 开源贡献与源码构建

Plinth 以 **GPL-3.0** 协议开源。无论你想修复一个 Bug、改进中文或英文文档、开发社区主题，还是参与核心 Rust 引擎开发，都欢迎随时加入。

- **主程序仓库**：[DEEIX-AI/plinth](https://github.com/DEEIX-AI/plinth)
- **扩展与多语言仓库**：[DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions)
- 社区扩展登记、更新与撤回见 [plinth-registry](https://github.com/DEEIX-AI/plinth-registry)
- **问题追踪与需求讨论**：[GitHub Issues](https://github.com/DEEIX-AI/plinth/issues)
- **社区交流**：[Discord](https://discord.gg/NMf4zrCscg)

## 从源码构建 Plinth

1. 安装 `rustup` 以及你所在操作系统的原生编译依赖（仓库根目录 `rust-toolchain.toml` 会自动选择锁定的 Rust 工具链）。
2. 在仓库根目录编译主程序与内置终端辅助组件 `plinth-pty`：

```sh
cargo build --locked -p plinth -p plinth-pty
```

3. 使用独立实例打开仓库自带的示例笔记目录进行测试（避免影响你日常使用的配置与最近项目）：

```sh
cargo run --locked -p plinth -- --new-instance "examples/inside-plinth/Plinth Notes"
```

在 macOS 上开发时，也可以运行 `python3 scripts/dev.py` 启动隔离开发副本并在修改代码后自动重编。

## 启动完整实验版（用于测试 L1 扩展）

如果你需要本地开发或测试 `commands`、`formatters`、`languageServers` 等 L1 扩展能力：

```sh
cargo run --locked -p plinth --features plinth-app/experimental-modules -- --new-instance
```

## 隔离测试与数据安全

- 调试和复现 Bug 时，优先使用 `examples/inside-plinth/Plinth Notes` 示例工作区。
- 运行 `cargo xtask plugin install` 或扩展测试前，先准备独立临时数据目录，防止测试数据污染日常 `~/.config/plinth` 或已安装的主题与扩展。

## 关键 Crate 模块速览

| Crate | 职责说明 |
| --- | --- |
| `plinth-app` | 桌面主程序、窗口布局、设置、工作区与扩展管理 UI |
| `plinth-editor` / `plinth-richtext` | 编辑内核、实时排版装饰与布局 |
| `plinth-markdown` / `plinth-typeset` / `plinth-render` | Markdown 解析、排印布局与离线渲染 |
| `plinth-theme` | `theme.toml` v2 清单解析、交互色推导、对比度校验与随机主题 |
| `plinth-plugin` / `plinth-ext` | 扩展清单、L0/L1 准入检查、图标主题与语言包加载 |
| `plinth-i18n` | Fluent 多语言运行时与翻译基准导出 |
| `plinth-config` / `plinth-backend` / `plinth-watch` | 配置存储、原子文件操作与磁盘变更监听 |
| `plinth-pty` | 内置终端辅助进程 |

## 提交 Issue 与 PR 规范

- **写清复现信息**：操作系统与架构、Plinth 版本、键位方案、最小复现步骤、预期行为与实际表现。
- **做好隐私脱敏**：提交截图、配置或日志前，务必移除个人绝对路径、用户名、邮箱、内网地址、令牌密钥与无关私人正文。
- **保持 PR 聚焦**：一个 PR 尽量围绕一个清晰目标，附上本地验证命令与结果。

## 文档贡献、写作规范与术语表

中文用户与开发者文档维护在 `plinth-site` 仓库的 `content/docs/zh/`（目录清单在 `src/lib/docs/manifest.ts`）。改进错别字、补充示例或翻译英文版前，请先对齐以下约定：

### 核心中英术语对照

| 英文 | 中文统一译法 | 说明 |
| --- | --- | --- |
| Workspace | 工作区 | 硬盘上的本地文件夹（不要叫“库”或 Vault） |
| Start Page | 起始页 | 新建标签页时的轻量入口 |
| Live Preview | 实时排版 | 默认的所见即所得 Markdown 编辑模式 |
| Source Mode | 源码模式 | 纯文本 Markdown 编辑模式 |
| Command Palette | 命令面板 | 按键呼出的全局命令搜索列表 |
| Open Quickly | 快速打开 | 按文件名与标题快速跳转 |
| Outline | 大纲 | 左侧 Linear 风格刻度条与停靠标题树 |
| Split View | 分屏视图 | 多文档左右对照编辑或预览 |
| Front Matter | YAML 笔记属性 | 文首 `---` 包裹的元数据区 |
| WikiLinks | 双链 | `[[笔记]]` 形式的内部链接 |
| Extension | 扩展 | 插件、主题、图标与语言包的统称 |
| Colorway / Rhythm | 配色 / 阅读节奏 | 主题内建的备选色板与行距档位 |

### 写作与排版规范

- **跨平台按键标注**：同时写清 macOS 与 Windows / Linux 组合键（例如 `⌘K` / `Ctrl+K`）。
- **Markdown 粗体边界**：不要把中文全角括号或引号包在 `**...**` 外侧紧邻汉字的位置，改写为 `「**词**」` 或 `（**词**）`，避免 CommonMark 解析失效。
- **文档与版本同步**：只描述当前已发布版本实际具备的功能；涉及未默认开启的实验能力时明确标注。
- **本地验收命令**：在 `plinth-site` 根目录执行 `pnpm run test:site && pnpm run typecheck && pnpm run test:languages`，确认全部链接、图片与标题校验通过。

## 延伸阅读

- [扩展总览](./overview.md)
- [主题清单与配色 Token 速查（theme.toml）](./theme-tokens.md)
- [校验、打包与上架商店](./publishing.md)
- [常见问题排查](../guides/troubleshooting.md)
