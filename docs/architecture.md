# 织剧视界 Demo 项目结构

```text
.
├── app
│   ├── api
│   │   └── analyze
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── package.json
├── tsconfig.json
├── next-env.d.ts
├── docs
│   └── architecture.md
└── src
    ├── components
    │   ├── GraphCompareView.tsx
    │   └── SimulatorClient.tsx
    ├── data
    │   ├── mockStory.ts
    │   └── storyFixtures.ts
    ├── stores
    │   └── useStoryStore.ts
    └── types
        └── story.ts
```

## 模块职责

- `app/page.tsx`：串联 PRD 2.2.1 主流程，完成链接输入、模拟解析 Loading、历史人物模拟器和图谱对比视图切换。
- `app/api/analyze/route.ts`：接收用户选择记录，构造历史学家心境分析 Prompt，并调用 DeepSeek Chat Completions API；未配置 Key 时返回 Demo fallback 文本。
- `app/globals.css`：Tailwind 入口和模拟器淡入动画。
- `src/components/SimulatorClient.tsx`：PRD 3.4 历史人物模拟器组件，展示剧情文本、人物占位立绘、选项按钮和结局状态。
- `src/components/GraphCompareView.tsx`：PRD 3.5 对比分析组件，使用 React Flow 左右分屏渲染原始历史图谱和用户故事线图谱，并高亮被选择改变的关系边。
- `src/types/story.ts`：定义 PRD 4.4 对应的核心领域类型，包括 `Character`、剧情 `Node`、选项、选择记录、图谱节点/边、`StoryState`。
- `src/data/mockStory.ts`：提供黑客松演示用 Mock 数据，以《三国演义》赤壁之战曹操视角为例，包含故事元信息、4 个人物、6 个剧情节点和初始人物关系图谱。
- `src/data/storyFixtures.ts`：多剧本 Mock 路由字典，内置曹操、项羽、崇祯三套剧本，并通过 `topic` 参数或关键词匹配对应剧本。
- `src/stores/useStoryStore.ts`：Zustand 全局 Store，管理当前剧本、剧情节点、用户选择历史、是否到达结局，以及根据选择增量生成的图谱数据。
- `package.json`：声明 Next.js App Router + TypeScript + Tailwind CSS + Zustand + React Flow 的基础依赖和常用脚本。
- `tsconfig.json`：开启严格 TypeScript，并配置 `@/*` 指向 `src/*`，便于后续 App Router 页面和组件引用数据层。
