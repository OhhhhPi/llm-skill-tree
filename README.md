# LLM Skill Tree

以 Obsidian Graph View 风格呈现的 LLM 知识技能树 — 可视化依赖关系、按难度/状态着色、点击节点查看内容。所有知识点就是普通 Markdown 文件，整个 `src/vault/` 目录可以直接拖进 Obsidian 作为 vault 打开，零迁移成本。

## 功能

- **交互式图谱**：Cytoscape.js 渲染，支持拖拽、缩放、节点选中
- **依赖关系可视化**：`prereqs` 带箭头 (蓝色)、`[[wikilinks]]` 无向 (灰色)，自动去重
- **节点视觉编码**
  - 大小 = 难度 (`difficulty: 1-5`)
  - 颜色 = 分类 (math / basics / attention / architecture / training / inference / system / application)
  - 边框 = 学习状态 (unknown / learning / learned)
- **Markdown 预览**：点击节点右侧渲染内容，wikilink 可跳转
- **Obsidian 兼容**：标准 YAML frontmatter + `[[wikilinks]]`，无专有格式

## 技术栈

| 层 | 选型 |
|---|---|
| 构建 | Vite 5 |
| UI | React 18 + TypeScript |
| 图谱渲染 | Cytoscape.js |
| 图布局 | Dagre (seed LR) → Cola (flow + avoidOverlap 精修) |
| Markdown | react-markdown + remark-gfm + remark-wiki-link |
| Frontmatter | js-yaml + 正则切分 |

## 快速开始

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # 产物在 dist/
```

## 项目结构

```
llm-skill-tree/
├─ src/
│  ├─ main.tsx               # React 入口
│  ├─ App.tsx                # 顶层布局
│  ├─ styles.css
│  ├─ core/
│  │  ├─ types.ts            # Node / Edge / Graph / Note 类型
│  │  ├─ markdown.ts         # frontmatter + [[wikilink]] 解析
│  │  └─ vault.ts            # 加载 md 文件并构建图
│  ├─ components/
│  │  ├─ GraphCanvas.tsx     # Cytoscape 容器 + 布局管线
│  │  └─ NotePanel.tsx       # 侧边 Markdown 预览
│  └─ vault/                 # 知识点 md 文件（一个文件 = 一个节点）
└─ package.json
```

## 添加 / 编辑知识点

每个 `.md` 文件就是一个节点，文件名（去 `.md`）即节点 ID。

### Frontmatter 字段

```markdown
---
difficulty: 3              # 难度 1-5，决定节点大小
category: training         # math / basics / attention / architecture /
                           # training / inference / system / application
status: learning           # unknown / learning / learned
prereqs: [前置节点A, 前置节点B]   # 会生成蓝色带箭头的依赖边
aliases: [别名1]           # 可选
---
```

### 正文

正文可自由组织，其中的 `[[其他节点]]` 会被解析为关联边 (灰色无箭头)，并在右侧面板中可点击跳转。

```markdown
# 节点标题

## 前置
- [[Linear algebra]]
- [[Back-propagation]]

## 关键概念
- ...

## 参考资料
- ...
```

保存后 Vite HMR 会自动重新加载。

## 图布局策略

采用**两阶段管线**：

```
Dagre (LR 分层种子)  →  Cola (约束式力导向精修)
```

- **Dagre** 先按依赖拓扑排布，建立清晰的左→右学习方向
- **Cola** 以此为初始状态，开启 `flow: {axis: 'x'}` 保持方向，同时用 `avoidOverlap` 规避重叠，让整体分布更自然不死板

调节位置在 [`GraphCanvas.tsx`](src/components/GraphCanvas.tsx) 顶部的 `COLA_OPTIONS` / `SEED_OPTIONS`。

## Obsidian 兼容

`src/vault/` 整个目录可作为 Obsidian vault 打开：

- 所有文件都是标准 Markdown
- Frontmatter 是标准 YAML
- `[[wikilinks]]` 是 Obsidian 原生语法
- 未使用任何专有字段（`prereqs` 是自定义 frontmatter，Obsidian 会忽略但不报错；Dataview 插件可利用它）

反过来，想把已有 Obsidian vault 导入本项目，只需把 `.md` 文件复制到 `src/vault/` 即可。

## License

MIT
