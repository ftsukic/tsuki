# Tsuki v2 手势拖动弹出层（`PopupSwiper`）实施计划

## 目标概述

参照 **Arco Design Mobile 的 `PopupSwiper`** 设计，为 Tsuki v2 `Popup` 组件族新增支持原生手势跟手拖动、速度/距离双阈值关闭、弹簧回弹、遮罩透明度实时联动与滚动容器协调的 **`PopupSwiper`**（同时挂载为 `Popup.Swiper`）。

全部连续手势位移、方向锁定、阻尼计算与回弹/退出过渡均运行在 **UI 线程（RNGH + Reanimated Worklets）**，复用 Tsuki v2 既有的 Motion Policy（`enabled` / `reducedMotion` / `durationScale`）和 Root Overlay Host 体系，不引入新 Provider，不暴露内部 Motion/Gesture 运行时细节，也不改变现有 `Popup` 的行为与性能。

## 设计决策

1. **组件族归属与导出形态**：归入 `packages/tsuki/src/popup/`，导出 `PopupSwiper`（并挂载 `Popup.Swiper = PopupSwiper`，对齐 `Cell` / `CellGroup` / `Cell.Group`），共享 `PopupMask`、`style.ts` 与 `PopupThemeTokens`。
2. **拖动指示条默认值**：`showHandle` 默认 `false`（按需开启，不侵入内容布局），支持 `classNames.handle` / `styles.handle` 定制与 `dragArea="handle"`。
3. **反向拖拽阻尼**：`resistance` 默认 `0.75`（反向拉扯封顶 `24px`）；设为 `1` 严格禁止反向移动。
4. **宿主前提**：基于 `react-native-gesture-handler`，消费方应用根节点需包裹 `GestureHandlerRootView`。

## 架构与手势/过渡衔接

为避免松手关闭时面板跳变或双重位移，以及遮罩透明度突兀跳变，`PopupSwiper` 复用 `OverlayEntryTransition` 已有的 `setLocalContentTarget(true)` 机制，并在内部 `OverlayTransitionContext` 增加可选的 `maskDragProgress?: SharedValue<number>`：

- **松手瞬间**（`contentProgress = 1`）：`translate = releaseOffset + (exitTarget - releaseOffset) * (1 - 1) = releaseOffset`，零像素跳变。
- **退出终点**（`contentProgress = 0`）：`translate = exitTarget`（按实际触发方向或显式 `exitDirection` 完整滑出视口）。
- **遮罩联动**：`OverlayEntryTransition` 将遮罩透明度乘以 `Math.max(0, 1 - maskDragProgress)`；拖动时同步变淡，松手退出时从当前淡出比例继续淡出至 `0`，回弹时平滑恢复至 `1`。
- **受控拒绝关闭**：当受控父组件在收到 `onVisibleChange(false)` 后保持 `visible={true}`，组件检测到未进入退出态时自动平滑回弹回 `(0, 0)`。

## Public API 设计（`PopupSwiperProps`）

`PopupSwiperProps` 继承 `PopupProps`，新增属性：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `allowSwipeDirections` | `PopupSwipeDirection \| PopupSwipeDirection[]` | 按 `position` 推导（`bottom`→`['bottom']`、`top`→`['top']`、`left`→`['left']`、`right`→`['right']`、`center`→`['bottom']`） | 允许触发拖动关闭的方向；空数组 `[]` 禁用手势关闭。 |
| `exitDirection` | `PopupSwipeDirection` | 手势关闭沿触发方向；非手势关闭沿 `position` 默认方向 | 显式指定退出动画方向。 |
| `distanceToClose` | `number` | `0.3` | `(0, 1]` 表示面板在拖拽轴尺寸的比例；`> 1` 表示绝对逻辑像素（dp）。 |
| `speedToClose` | `number` | `600` | 快速轻扫关闭的速度阈值（px/s），需与允许方向同向且未反向回拖。 |
| `resistance` | `number` | `0.75` | 向非允许方向拖拽时的阻尼系数（`0` 无阻尼，`1` 禁止反向拖动，反向偏移封顶 `24px`）。 |
| `swipeEnabled` | `boolean` | `true` | 动态启用或禁用手势拖动关闭。 |
| `dragArea` | `'panel' \| 'handle'` | `'panel'` | 可拖动热区（整块面板或仅把手区域）。 |
| `showHandle` | `boolean` | `false` | 是否在对应边缘渲染拖动指示条。 |
| `onSwipeClose` | `(direction: PopupSwipeDirection) => void` | — | 手势触发关闭时在 `onVisibleChange(false)` 前调用。 |
| `classNames` | `PopupSwiperClassNames` | — | 在 `PopupClassNames` 基础上扩展 `handle` 槽位。 |
| `styles` | `PopupSwiperStyles` | — | 在 `PopupStyles` 基础上扩展 `handle` 槽位。 |

## 分阶段实施清单

### Phase 1：核心实现与单元测试

- `packages/tsuki/src/overlay/transition/transition-context.ts`：新增可选 `maskDragProgress?: SharedValue<number>`。
- `packages/tsuki/src/overlay/transition/overlay-transition.tsx`：提供 `maskDragProgress` 并在 `maskStyle` 中联动遮罩透明度。
- `packages/tsuki/src/popup/swipe.ts`：纯 Worklet 手势方向、轴锁、阻尼位移、距离/速度双阈值决策与退出目标计算。
- `packages/tsuki/src/popup/usePopupSwipe.ts`：RNGH Pan 手势、Reanimated 动画、Motion Policy 弹簧回弹与 `ScrollView` 协调 Hook。
- `packages/tsuki/src/popup/popup-swiper.tsx`：`PopupSwiper` 与 `PopupSwiperContent` 组件实现（含无跳变退出过渡、把手渲染与热区切换）。
- `packages/tsuki/src/popup/types.ts`、`packages/tsuki/src/popup/index.ts`、`packages/tsuki/src/index.ts`：导出 `PopupSwiper`、`Popup.Swiper` 与公开类型。
- `packages/tsuki/src/__tests__/popup-swiper.test.tsx`：纯逻辑单元测试与组件/手势/滚动协调集成测试。

### Phase 2：示例、文档、Consumer 与 Changeset

- `packages/tsuki/src/popup/__fixtures__/examples/swiper-basic.tsx`、`swiper-directions.tsx`、`swiper-scroll.tsx` 及 `overview.tsx`。
- `docs/components/v2/popup/index.md`（新增 `PopupSwiper` 完整章节）与 `README.md`（同步 runnable 示例计数 131 → 134）。
- `packages/consumer-fixtures/src/consumer-demo.tsx`（补充 `PopupSwiper` Consumer 集成验证）。
- `.changeset/popup-swiper-gesture.md`（minor Changeset）。

### Phase 3：全量验证

运行 `format:check`、`fixtures:check`、`typecheck`、`lint`、`package:test:v2`、`playground:test`、`build`、`release:check-package`、`consumers:config` 与 `git diff --check`。
