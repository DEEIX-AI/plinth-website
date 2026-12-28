# Mermaid 图表与代码块

Plinth 为围栏代码块提供本地语法高亮，并内置离线 **Mermaid** 图表渲染器，适合写技术设计文档、接口说明、复盘流程与项目排期。

## 围栏代码块与语法高亮

使用三个反引号 ```` ``` ```` 并注明语言标识即可启用语法高亮：

````markdown
```rust
fn greet(name: &str) -> String {
    format!("Hello, {name}!")
}
```
````

![代码块在实时排版视图中提供清晰的语言高亮与等宽排版](../assets/md-code.png)

实用细节：

- **保护区隔离**：代码围栏内的 `$`、`*`、`_`、`[[...]]` 与中文标点都不会被自动排版、智能标点或拼写检查改写。
- **嵌套围栏**：如果要在 Markdown 文档里展示「另一段含 ```` ``` ```` 的 Markdown 代码示例」，外层使用四个反引号 ````` ```` ````` 即可避免提前闭合。
- **主题配色跟随**：代码块背景与语法着色自动跟随当前主题的 `[syntax]` 与 `[elements.code_block]` 配置（详见[编写配色与排版主题](../developers/custom-themes.md)）。
- **宽代码横向滚动**：长命令行或未换行的 JSON 会保持独立横向滚动，不破坏正文栏宽。

## 离线 Mermaid 图表

把代码块语言设为 `mermaid`，Plinth 会在本地直接渲染矢量图表（无联网依赖，断网和导出均可使用）。

### 流程图（Flowchart）

````markdown
```mermaid
flowchart LR
  A["本地 Markdown"] --> B["Plinth 实时排版"]
  B --> C["PDF / HTML / PNG"]
  B --> D["Git / 云盘同步"]
```
````

### 时序图（Sequence Diagram）

````markdown
```mermaid
sequenceDiagram
  actor Writer as 写作者
  participant Plinth as Plinth 编辑器
  participant Disk as 本地磁盘
  Writer->>Plinth: 输入正文
  Plinth->>Disk: 原子写入 .md 文件
  Disk-->>Plinth: 监听外部改动
```
````

### 状态图与 ER 图

````markdown
```mermaid
stateDiagram-v2
  [*] --> Draft: 新建笔记
  Draft --> Reviewing: 审校
  Reviewing --> Published: 导出 / 发布
  Reviewing --> Draft: 继续修改
```
````

> [!TIP]
> 如果节点文字里包含括号、冒号或斜杠，建议用双引号包裹节点标签（例如 `A["导出 (PDF/HTML)"]`），可以避免 Mermaid 解析语法错误。

## 编辑与排查

- 把光标移入图表区域即可切换编辑原始 Mermaid 定义；移开后立刻刷新预览。
- 语法有误时不会破坏整篇文档的渲染，按报错提示补齐引号或关键字即可恢复。
- 也可通过斜杠菜单输入 `/mermaid` 快速插入模板骨架。

## 延伸阅读

- [数学公式](./math.md)
- [Markdown 语法指南](./markdown.md)
- [导出与云盘 / Git 协同](../workspace/export-and-sync.md)
