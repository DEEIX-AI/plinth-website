# 安全与纯资源模型

Plinth 的扩展体系从设计上坚持最小攻击面：**所有扩展均为声明式纯资源包，不含可执行代码，也不允许申请进程权限。**

## 纯资源整包准入规则

扫描、暂存或安装扩展时，Plinth 按**整个扩展包**统一准入：

- 支持的贡献点严格限定为 `themes`、`styleOverlays`、`iconThemes` 与独立单语 `localizations`。
- 只要清单声明了不受支持的贡献点或非空 `permissions`，桌面端与目录校验都会**整包拒绝**，不加载其中任何资源。
- 语言包（`localizations`）必须只包含单个语言声明，不得与其他贡献类型混用。
- 在 `cargo xtask plugin check <dir> --json` 中，`resourceIssue` 为 `null` 表示满足准入规则，否则报告具体拒绝原因。

## 归档与素材安全加固

- **路径安全**：拒绝符号链接、隐藏文件（`.git`、`.DS_Store`）、绝对路径、反斜杠、`..` 越界段、盘符前缀以及大小写冲突路径。
- **体积与条目上限**：压缩包 ≤ `40 MiB`，解压总大小 ≤ `20 MiB`，最多 `4,096` 项，`plugin.json` ≤ `256 KiB`。
- **SVG 安全限制**：文件图标 SVG 必须是独立矢量文件，严禁 `<script>`、`foreignObject`、嵌套位图或 `<use>` 引用。
- **固定版本校验下载**：从在线目录安装时，只从登记文件固定的 GitHub Release 标签下载，并在解压前强制核对 64 位 SHA-256 摘要。

## 官方目录审核规则

提交到 [DEEIX-AI/plinth-extensions](https://github.com/DEEIX-AI/plinth-extensions) 的所有社区扩展均须遵守：

1. **严格纯资源**：不得声明可执行命令或任何权限。
2. **完全离线素材**：字体、图标和封面图等所有资源必须随包提供，不得在运行时联网拉取远程素材。
3. **许可证清晰且无私密信息**：非语言包必须附带 `README.md` 与 `LICENSE`（保留上游配色、图标和字体许可证），严禁夹带令牌、密钥或个人数据。

> [!WARNING]
> 自动化检查（`scripts/check.py`、`scripts/catalog.py`、`scripts/translations.py`、`unittest`）仅验证结构、约束与 SHA-256 摘要，不构成人工许可证合规背书。

## 宿主可信提示保护

涉及永久删除、备份恢复、扩展安装与移除等高风险或安全相关的确认弹窗**始终由 Plinth 宿主提供文案**。即使启用了外部语言包，这些关键提示也会继续使用宿主内置可信文本，防止不可信译文误导用户。

## 延伸阅读

- [扩展总览](./overview.md)
- [清单规范（plugin.json）](./manifest.md)
- [校验、打包与上架商店](./publishing.md)
