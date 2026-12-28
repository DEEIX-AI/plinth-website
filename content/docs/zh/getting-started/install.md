# 安装与更新

Plinth 提供 **macOS**、**Windows** 与 **Linux** 原生桌面安装包，使用 Rust 编译并自带离线渲染管线。三个平台共用同一套纯文本 Markdown 格式与配置文件结构，笔记文件夹可以直接跨系统拷走使用。

## 系统要求与安装包矩阵

请从 [Plinth 官网下载页](https://plinthwrite.com/zh/downloads) 或 [GitHub Releases](https://github.com/DEEIX-AI/plinth/releases) 获取对应平台的官方安装包：

| 平台 | 架构与最低系统要求 | 安装包形式 |
| --- | --- | --- |
| **macOS** | macOS 11 Big Sur 及以上（Apple 芯片 `aarch64` / Intel `x86_64`） | `.dmg` 磁盘映像 |
| **Windows** | Windows 10 1809 及以上（`x86_64` / `ARM64`） | Setup `.exe`、`.msi`、便携 `.zip`、Scoop |
| **Linux** | `x86_64` / `ARM64`，`glibc 2.28+`（Ubuntu 20.04+、Debian 10+、RHEL 8+ 及更新发行版，支持 X11 与 Wayland） | `.AppImage`、`.deb`、`.rpm`、Arch 独立包 |

> [!NOTE]
> 所有正式发行物都会随 Release 提供 `SHA256SUMS` 校验清单，下载后可用于核对安装包完整性。

## 各平台安装步骤

### macOS

1. 根据芯片类型选择对应的 `.dmg`：Apple Silicon（M1/M2/M3/M4）下载 `aarch64` / Apple 芯片版本，Intel Mac 下载 `x86_64` 版本。
2. 双击打开 `.dmg`，将 `Plinth.app` 拖入「应用程序」文件夹，然后从启动台或 Spotlight 启动。
3. **设为默认 Markdown 编辑器**：打开「设置 → 通用」，将 `.md` / `.markdown` 的默认打开方式设为 Plinth。
4. **安装命令行启动器**：在同一设置页安装 `plinth` 启动器命令，之后即可在终端运行 `plinth .` 或 `plinth 笔记.md`（详见[命令行与 URI 协议](../guides/command-line.md)）。
5. 在访达中选中 Markdown 文件，按空格键即可快速查看。若安装了多个预览扩展，可在「设置 → 通用 → 访达快速查看」中管理。

#### macOS 首次打开提示「无法验证」或「已损坏」

> [!NOTE]
> Plinth 是开源项目，目前尚未购买 Apple 付费开发者公证，因此 macOS 会默认拦截未公证应用。安装包由 GitHub Actions 从公开源码构建，你可以对照同页 `SHA256SUMS` 校验文件完整性。

**先确认已把 `Plinth.app` 拖进「应用程序」文件夹**（不要直接在 `.dmg` 窗口内双击打开，否则系统会以只读隔离模式运行，后续处理也会失败）。

**方式一（推荐，适用 macOS 15 Sequoia 及以上）**

1. 从「应用程序」双击打开 Plinth；弹出安全提示时，点击「完成」或「好」。
2. 打开 **系统设置 → 隐私与安全性**，滑到底部 **安全性** 区域。
3. 找到关于 Plinth 的拦截提示，点击 **「仍然打开」**，按提示输入登录密码或验证触控 ID 即可（仅首次打开需要）。

> macOS 15 Sequoia 起已移除旧版的「右键 → 打开」绕过方式，请直接通过「系统设置 → 隐私与安全性」放行。

![macOS 系统设置中在「隐私与安全性」底部点击「仍然打开」的操作示意](../assets/macos-open-anyway-zh.svg)

**方式二（弹窗直接提示「已损坏，无法打开」，或设置里没有「仍然打开」按钮时）**

按 `⌘ + 空格` 打开 **终端**，粘贴以下命令并回车（仅清除浏览器添加的下载隔离标记，无需 `sudo` 管理员密码）：

```sh
xattr -dr com.apple.quarantine /Applications/Plinth.app
```

执行完毕后再从「应用程序」打开 Plinth 即可。

### Windows

- **Setup `.exe` / `.msi`（推荐）**：双击按向导完成安装，会自动关联 `.md` / `.markdown` 文件图标、右键打开方式以及内置终端所需的 `plinth-pty` 辅助组件。
- **Scoop 安装**：如果你习惯用 Scoop 管理桌面软件：

```powershell
scoop bucket add plinth https://github.com/DEEIX-AI/plinth
scoop install plinth/plinth
```

后续直接运行 `scoop update plinth` 即可升级。

- **便携 `.zip` 版**：解压到任意可写目录后直接双击 `plinth.exe`。便携版会自动将配置、主题、扩展与工作区状态全部收拢保存在 `plinth.exe` 同级的 `data\` 目录中；若该目录尚未初始化且系统目录中已有旧配置，首次启动会提示或自动迁入。

### Linux

- **Debian / Ubuntu**：

```sh
sudo apt install ./Plinth-*.deb
```

- **Fedora / RHEL**：

```sh
sudo dnf install ./Plinth-*.rpm
```

- **Arch Linux**：下载独立包并通过 `pacman -U` 安装。
- **通用 `.AppImage`**：下载后添加可执行权限即可直接启动（无需 root 安装）：

```sh
chmod +x Plinth*.AppImage
./Plinth*.AppImage
```

## 校验下载文件完整性

从 GitHub Releases 同页下载 `SHA256SUMS` 后，可以在终端中核对哈希值：

```sh
# macOS / Linux
shasum -a 256 -c SHA256SUMS --ignore-missing

# Windows PowerShell
Get-FileHash .\Plinth-setup.exe -Algorithm SHA256
```

确认输出摘要与 `SHA256SUMS` 中对应文件名一致后再运行安装。

## 检查更新与切换更新通道

从 0.1.0 正式版升级到 0.1.1，可以直接在稳定通道检查更新。从 0.0.x 或 0.1.0 测试版升级时，先保存文档并退出 Plinth，下载与原有架构和安装方式匹配的安装包，手动覆盖安装一次。保留原有配置和工作区。

Plinth 内置更新检查与下载引导，默认在启动后与运行期间定期检查新版本：

1. **查看当前版本与通道**：打开「设置 → 通用」（或「关于」）。
2. **稳定版 vs 测试版**：你可以在「稳定版（Stable）」与「测试版（Beta）」通道之间切换；切换通道时会自动清理另一个通道尚未安装的待装包，并在跨版本退回时给出明确提示。
3. **关闭自动联网检查**：如果你在严格内网或完全离线环境中使用 Plinth，可在设置中关闭自动检查更新，或在 `config.json` 中写入：

```json
{
  "update": {
    "autoCheck": false
  }
}
```

> [!WARNING]
> **macOS 早期测试版升级提示**：若你从较早的测试版（如 `beta.4` 之前）升级时遇到签名校验错误，请先保存所有打开的文档并完全退出 Plinth，再下载对应芯片架构的最新 `.dmg` 核对 `SHA256SUMS` 后覆盖安装。

## 卸载与保留数据

卸载前，先打开一篇笔记，执行「在目录中显示当前文件」。通过「打开文件夹」添加的笔记在原位置。通过「新建工作区」创建的笔记可能在应用数据目录的 `workspaces/` 里。

**先备份，再清理。** macOS 的配置和内置笔记可能在同一个目录，Windows 便携版的笔记可能在程序旁的 `data` 里。请按[各系统目录树与备份步骤](../workspace/data-and-backups.md)核对副本后再清理。

## 延伸阅读

- [快速上手](./quick-start.md)
- [核心理念与文件安全](./philosophy.md)
- [常见问题排查](../guides/troubleshooting.md)
