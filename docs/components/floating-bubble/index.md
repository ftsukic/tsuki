# FloatingBubble 悬浮气泡

`FloatingBubble` 是可在页面内容上拖动的悬浮入口。它只覆盖自身可触摸区域，松手后可吸附到边缘，并可收拢到屏幕边缘。坐标相对于组件所在容器左上角；默认容器尺寸来自 `useWindowDimensions()`，也可以通过 `containerSize` 明确指定。

## 组件预览

- [基础拖动、受控坐标和侧边收拢](../../../packages/tsuki/src/floating-bubble/__fixtures__/overview.tsx)
- [基础用法](../../../packages/tsuki/src/floating-bubble/__fixtures__/examples/basic.tsx)
- [受控位置](../../../packages/tsuki/src/floating-bubble/__fixtures__/examples/controlled.tsx)
- [侧边收拢](../../../packages/tsuki/src/floating-bubble/__fixtures__/examples/collapse.tsx)

## 引入

```tsx
import { FloatingBubble } from '@ftsukic/tsuki'
import type { FloatingBubbleOffset, FloatingBubbleRef } from '@ftsukic/tsuki'
```

## API

### FloatingBubble

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 自定义气泡内容；传入后不锁定宽高。裸字符串、数字和 bigint 会被安全渲染为 Tsuki `Text`。 |
| `icon` / `label` | `ReactNode` | — | 简单图标与文字布局；`children` 存在时优先使用 `children`。 |
| `size` | `number` | `56` | 默认圆形气泡尺寸；自定义内容时仅作为初始测量估值，不强制固定内容尺寸。 |
| `offset` | `FloatingBubbleOffset` | — | 受控左上角坐标；仅坐标值变化时立即同步。 |
| `defaultOffset` | `FloatingBubbleOffset` | 右下角 | 非受控初始坐标，只用于首次 SharedValue 初始化；后续 prop 变化不重置当前位置。 |
| `onOffsetChange` | `(offset, { side }) => void` | — | 拖动结束或吸附/收拢落位后调用一次，不逐帧触发。 |
| `axis` | `'xy' \| 'x' \| 'y' \| 'lock'` | `'xy'` | 自由拖动、限制为水平/垂直，或只允许点击。 |
| `magnetic` | `'x' \| 'y' \| 'none'` | `'x'` | 松手吸附到左右/上下边界，或保持释放坐标。 |
| `draggable` | `boolean` | `true` | 是否允许拖动。 |
| `disabled` | `boolean` | `false` | 禁用点击与拖动。 |
| `gap` | `number \| { top?, right?, bottom?, left? }` | `16` | 气泡到容器四边的安全间距。 |
| `containerSize` | `{ width, height }` | 窗口尺寸 | 容器边界；尺寸变化时只进行必要的坐标 clamp。 |
| `collapsible` | `boolean` | `false` | 允许从已贴边位置继续向外拖动并收拢。 |
| `collapsed` | `boolean` | — | 受控收拢状态。 |
| `defaultCollapsed` | `boolean` | `false` | 非受控初始收拢状态。 |
| `onCollapsedChange` | `(collapsed) => void` | — | 请求切换收拢状态时调用。 |
| `collapsedVisibleSize` | `number` | `22` | 收拢后露出的宽度。 |
| `renderCollapsed` | `(info: { side }) => ReactNode` | — | 收拢时可选的自定义把手内容。 |
| `className` / `style` | `string` / `StyleProp<ViewStyle>` | — | 应用于气泡根节点。 |
| `classNames` / `styles` | `FloatingBubbleClassNames` / `FloatingBubbleStyles` | — | `root`、`content`、`icon`、`label` 语义槽位。 |

`FloatingBubbleProps` 继承 React Native `PressableProps`，但自行管理 `children`、`style` 和 `onLayout`（用户 `onLayout` 仍会收到根气泡布局事件）。无障碍角色默认为 `button`；请为图标型入口提供 `accessibilityLabel`。收拢时 `accessibilityState.expanded` 为 `false`，点击只会展开，不会调用业务 `onPress`。

`style` 映射根节点，槽位优先级为默认主题样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅根）。默认背景和前景使用当前主题语义色，圆形默认气泡尺寸为 56。

### 位置和手势

默认使用窗口宽高计算首帧边界，所以 `defaultOffset` 不会等待 `onLayout` 后再从 `(0, 0)` 跳到目标位置。可将最终 `onOffsetChange` 坐标保存到页面状态，并在页面恢复时通过 `defaultOffset` 首次初始化；如果组件保持挂载，SharedValue 会继续保留位置和收拢状态。

受控 `offset` 仅在 `x` 或 `y` 数值改变时无动画同步。容器或气泡真实尺寸改变后才 clamp 到新的可用区域。拖动坐标和吸附动画都留在 UI thread，通知只在落位后通过 `scheduleOnRN` 回到 JS。

根浮层定位层使用 `pointerEvents="box-none"`，只有气泡自身参与命中测试。MotionConfig 关闭动画或系统启用 reduced motion 时，位置直接落位，结束回调仍正常执行。

### 命令式方法

`FloatingBubbleRef` 提供 `setOffset(offset, { animated? })`、`collapse()` 和 `expand()`。默认 `setOffset` 使用当前 Motion 策略动画；`animated: false` 可立即定位。

```tsx
const ref = useRef<FloatingBubbleRef>(null)
ref.current?.setOffset({ x: 24, y: 80 }, { animated: false })
ref.current?.collapse()
ref.current?.expand()
```
