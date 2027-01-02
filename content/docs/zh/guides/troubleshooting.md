# 常见问题排查

笔记找不到时，先保留现有文件和草稿。重装或重置设置前，按情况选择下一步。

- [误点「不保存」、覆盖了原文或发生同步冲突](../workspace/autosave-and-conflicts.md)
- [换机后找不到内置工作区，或想定位日志](../workspace/data-and-backups.md)
- [图片没有跟着笔记移动](../writing/images.md)
- [键盘快捷键与预期不同](../customization/shortcuts.md)

## 安装与升级

### macOS 首次打开提示「无法验证开发者」或「已损坏，无法打开」

Plinth 为开源项目，暂未购买 Apple 付费公证，macOS 会默认拦截未公证应用。请先确认已将 `Plinth.app` 拖入「应用程序」文件夹，然后按对应弹窗处理：

- **提示「无法验证」/「未打开」**：点「完成」关闭提示，打开 **系统设置 → 隐私与安全性 → 安全性**，找到 Plinth 点击 **「仍然打开」** 并验证密码或触控 ID（仅首次需要；macOS 15 起已移除右键「打开」）。
- **提示「已损坏，无法打开」或设置里没有「仍然打开」**：在「终端」中运行 `xattr -dr com.apple.quarantine /Applications/Plinth.app`（无需 `sudo`）清除浏览器下载隔离标记后再启动。

完整步骤与校验说明见[安装与更新](../getting-started/install.md#macos)。

### macOS 升级提示签名错误或无法打开

如果你从较早的测试版升级时遇到签名校验失败提示：

1. 先保存当前所有未保存的笔记并完全退出 Plinth。
2. 前往[官网下载页](https://plinthwrite.com/zh/downloads)或 [GitHub Releases](https://github.com/DEEIX-AI/plinth/releases) 下载与芯片架构匹配的 `.dmg`。
3. 对照同页 `SHA256SUMS` 校验后，拖入「应用程序」覆盖安装。

### Linux 无法启动或提示 `glibc` 版本不兼容

当前 Linux 发行包基线已降至 `glibc 2.28+`（支持 Ubuntu 20.04、Debian 10、RHEL 8 及更新版本）。如果仍在使用更旧的发行版，请升级系统或在更新的环境从源码构建；`.AppImage` 无法启动时先确认已执行 `chmod +x`。

### 无法检查更新

Plinth 先访问下载服务器，连接失败时会尝试 GitHub。请检查网络与代理设置。也可从 [GitHub 发布页](https://github.com/DEEIX-AI/plinth/releases) 手动下载安装。

## 编辑器与终端

### 内置终端无法启动

内置终端依赖随安装包一起分发的 `plinth-pty` 辅助组件：

- 桌面安装包用户：请升级到最新发行版覆盖安装。
- 源码自行构建用户：编译时务必包含 `plinth-pty`：`cargo build --locked -p plinth -p plinth-pty`。

### 中文输入法组字或标点快捷键异常

- 升级到最新版 Plinth（已针对 IME 组字期间的标点快捷键、光标缩放偏移与行内代码后接中文标点避头尾折行进行修复）。
- 如遇到可稳定复现的按键异常，请在 Issue 中说明操作系统版本、输入法名称、键位方案与按键顺序。

## 扩展与语言包

### 手动安装扩展被拒绝

请使用最新桌面版打开[扩展商店](../customization/extensions.md)。如果旧主题无法加载，请升级至 V2 格式。Book 主题需更新至 1.0.1。

- 只要包内声明了不受支持的贡献点或非空 `permissions`，桌面版会**整包拒绝加载**。
- 确保根目录包含有效的 `plugin.json`（上架目录须为严格 JSON），且扩展 ID 合法。

### 语言包安装或启用时报参数不匹配

例如提示 `settings-updates-ready expected {"version"}, got {"platform", "version"}`，说明该语言包的翻译版本落后于当前 Plinth 宿主内置消息结构：

- 前往 **设置 → 扩展** 将对应语言包更新到最新版本；
- 或暂时切回内置简体中文 / 英文等待语言包更新。

## 四步最小化排障流程

如果遇到无法一眼定位的异常，推荐按下面 4 步隔离排查（相当于创建一个「沙盒环境」，完全不碰你的日常配置和笔记）：

1. **先关闭扩展与自定义主题复现**：在 **设置 → 扩展** 临时关闭第三方语言包 / 图标 / 主题扩展，并在 **设置 → 外观** 切回内置默认主题，确认问题是否消失。
2. **用 `PLINTH_DATA_ROOT` 启动干净隔离实例**：
   - macOS / Linux：
     ```sh
     PLINTH_DATA_ROOT=/tmp/plinth-sandbox plinth --new-instance
     ```
   - Windows（PowerShell）：
     ```powershell
     $env:PLINTH_DATA_ROOT="$env:TEMP\plinth-sandbox"; plinth --new-instance
     ```
   如果问题在干净实例里不复现，多半来自本地 `config.json` 或某个扩展状态。
3. **收集最近运行日志**：按[笔记、设置与备份位置](../workspace/data-and-backups.md)中的日志目录路径提取最新日志文件（macOS：`~/Library/Logs/Plinth/`，Windows：`%LOCALAPPDATA%\Plinth\Logs\`，Linux：`~/.local/state/plinth/logs/`）。
4. **整理最小复现包提 Issue**：准备一份不含隐私内容的最小 `.md` 示例文件、操作系统与架构、Plinth 版本号（见 **设置 → 关于**）、键位方案与脱敏日志，提交至 [GitHub Issues](https://github.com/DEEIX-AI/plinth/issues)。

## 配置备份与重置

所有个人偏好都在单个 `config.json` 中（运行 `plinth config path` 查看精确路径）。排查异常行为时：

1. 先复制一份 `config.json` 作为备份。
2. 临时移走疑似有问题的字段（或重命名 `config.json` 让 Plinth 重新生成默认配置）。
3. 重启 Plinth 验证问题是否消失。

## 提 Issue 前的隐私脱敏清单

向 [GitHub Issues](https://github.com/DEEIX-AI/plinth/issues) 或 [Discord](https://discord.gg/NMf4zrCscg) 发送日志、配置或截图前，请先确认已移除或打码：

- 个人绝对路径、用户名、邮箱与内网地址
- API 密钥、访问令牌、Cookie 与密码
- 与问题无关的私人笔记正文、图片或客户数据

## 延伸阅读

- [笔记、设置与备份位置](../workspace/data-and-backups.md)
- [安装与更新](../getting-started/install.md)
- [设置总览与配置文件](../customization/settings-and-config.md)
- [开源贡献与源码构建](../developers/contributing.md)
