# 星潮空间站 · BTH012 Assignment 2

一个完全使用 **HTML5 DOM + 标准 JavaScript + CSS** 制作的网格探索游戏。玩家在随机生成的空间站中回收 3 枚能源核心，避开危险并抵达撤离舱。

## 运行

需要 Node.js 20+。

```bash
npm install
npm run dev
```

打开终端显示的本地地址。

## 质量检查

```bash
npm run lint       # ESLint：0 errors / 0 warnings
npm test           # Vitest：32 个单元与 DOM 集成测试
npm run build      # 生成 dist/ 生产版本
npm run check      # 一次执行以上三项
```

## 操作

| 操作 | 键盘 | 触摸 |
| --- | --- | --- |
| 移动 | 方向键 / WASD | 屏幕方向按钮 |
| 拾取 | E | E 按钮 |
| 使用维修包 | Q | 物品栏按钮 |
| 全屏 | M | 右上角全屏按钮 |

## 规则

- 回收全部 3 枚能源核心后，前往紫色撤离舱。
- 等离子泄漏造成 18 点伤害，失控无人机造成 12 点伤害。
- 维修包恢复 25 点生命；满生命时不会消耗。
- 生命降至 0 时任务失败。
- 每局使用固定种子生成可复现地图；重新开始会生成新地图。

## 实现要点

- ES 模块拆分核心模型、内容、随机工具、世界与总控制器。
- `World.generateMap()` 是生成器，使用深度优先算法开凿迷宫。
- `World` 实现 `Symbol.iterator`，可按行优先顺序迭代。
- `Item.actions` 将动作名映射到箭头函数。
- 使用 `map`、`filter`、`flatMap`、`find`、`forEach` 等函数式数组方法。
- 游戏图形全部由 DOM 元素与 CSS 构建；欢迎页使用原创 AI 生成插画。
- 所有样式位于 `styles/main.css`，HTML 与脚本均无内联样式。
- 包含背景漂移、扫描线、核心悬浮、危险闪烁、信标脉冲、受伤震动等 10 种以上 CSS 动画，并支持 `prefers-reduced-motion`。

## 目录

```text
index.html              欢迎页与游戏界面
styles/main.css         全部样式与动画
src/
  main.js               入口
  Game.js               状态机、输入、规则、DOM 渲染
  World.js              随机地图生成与迭代
  Location.js           地图位置
  Player.js             玩家状态
  Item.js               物品与动作映射
  Hazard.js             危险与效果
  content.js            游戏内容工厂
  random.js             伪随机数与函数式工具
tests/                  Vitest 测试
docs/design-spec.md     A 部分设计规范
docs/video-script.md    B 部分演示与代码讲解脚本
docs/demo.mp4           25 秒实机演示（中文字幕）
assets/                 原创 AI 游戏插画
```

## 技术说明

游戏只依赖标准 JavaScript 与浏览器 API。Vite 仅用于开发和构建，Vitest 仅用于测试，ESLint 仅用于静态检查，不包含游戏地图或渲染组件库。
