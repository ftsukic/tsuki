# Tooltip 提示

## 介绍

`Tooltip` 在触发项附近显示简短提示。移动端默认通过长按触发，也可改为点击；提示内容是非交互气泡，支持受控显示、自动关闭、位置避让和滚动中的锚点跟随。

## 引入

```tsx
import { Button, Tooltip } from '@ftsukic/tsuki'
```

## 代码演示

```tsx
function HelpHint() {
  return (
    <Tooltip content="说明此设置会产生什么影响。" placement="top" asChild>
      <Button variant="ghost">帮助</Button>
    </Tooltip>
  )
}
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 触发内容。默认包裹可访问的 Pressable；`asChild` 为 `true` 时直接克隆子元素。 |
| `content` | `ReactNode` | 必填 | 提示内容。字符串和数字使用主题文字样式。 |
| `trigger` | `'long-press' \| 'press'` | `'long-press'` | 打开提示的移动端手势。提示显示后，再次点击触发项可关闭。 |
| `visible` | `boolean` | 非受控 | 受控可见状态。 |
| `defaultVisible` | `boolean` | `false` | 未传入 `visible` 时的初始状态。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 触发项、遮罩、Android Back 或自动关闭请求状态变化时调用。 |
| `afterOpen`, `afterClose` | `() => void` | — | 进入或退出过渡完成时调用。 |
| `placement` | `TooltipPlacement` | `'top'` | 首选方向和对齐方式：`top`、`bottom`、`left`、`right`，可加 `-start` / `-end`；`'auto'` 选择可用空间较大的一侧。 |
| `offset` | `number` | `8` | 触发项与气泡之间的 React Native 布局单位间距。 |
| `collisionPadding` | `number \| Partial<Record<'top' \| 'right' \| 'bottom' \| 'left', number>>` | `8` | 气泡到目标 Host 边缘的最小距离。 |
| `avoidCollisions` | `boolean` | `true` | 尽量翻转方向并将气泡限制在 Host 范围内。 |
| `repositionKey` | `string \| number` | — | 改变该值可要求重新测量锚点，例如将滚动偏移传入此属性。 |
| `scrollBehavior` | `'follow' \| 'dismiss'` | `'follow'` | 祖先滚动时跟随锚点，或在滚动开始时关闭。 |
| `asChild` | `boolean` | `false` | 克隆单个子元素并合并按压、长按和无障碍状态，不额外添加 Pressable。 |
| `closeOnPressOutside` | `boolean` | `false` | 为 `true` 时渲染透明的全屏点击区域，点击外部可关闭提示。 |
| `closeOnBack` | `boolean` | `true` | 是否响应 Android Back 关闭请求。 |
| `autoCloseDuration` | `number` | — | 打开后自动请求关闭的毫秒数。 |
| `disabled` | `boolean` | `false` | 禁用触发项交互。 |
| `initialFocusRef`, `returnFocusRef` | `RefObject<ComponentRef<typeof View> \| null>` | — | 打开和关闭时可选的无障碍焦点目标。 |
| `accessibilityLabel` | `string` | — | 触发按钮的无障碍标签。 |
| `accessibilityHint` | `string` | 自动生成 | 触发项操作提示；默认说明当前手势对应的操作。 |
| `className`, `style` | `string`, `StyleProp<ViewStyle>` | — | 设置触发容器样式。 |
| `classNames` | `TooltipClassNames` | — | `root`、`content` 和 `text` 槽位的 NativeWind 类。 |
| `styles` | `TooltipStyles` | — | `root`、`content` 和 `text` 槽位的 React Native 样式。 |
| `testID` | `string` | — | 触发容器的测试标识。 |

传入 `visible` 后，Tooltip 进入受控模式；需要在 `onVisibleChange` 中更新该值才能切换显示状态。`defaultVisible` 仅用于初始化非受控状态。

Tooltip 使用非模态浮层过渡，气泡本身不可交互。默认不渲染外部点击层，因此周围界面保持可操作；设置 `closeOnPressOutside` 后才会加入关闭用点击层。Android Back 默认请求关闭。

定位会测量触发项和根 Host，在视图布局、窗口尺寸变化或 `repositionKey` 更新时重新计算。祖先使用 `FloatingScrollView` 或 `FloatingScrollScope` 时，`scrollBehavior="follow"` 会在 UI 线程跟随锚点，并在滚动结束时重新测量；`'dismiss'` 会在滚动开始时关闭提示。

## 样式与主题

Tooltip 气泡通过语义类使用前景色背景和背景色文字，可通过 `classNames` 或 `styles` 覆盖 `root`、`content`、`text` 三个槽位。`className` 与 `style` 作用于触发容器。`TooltipThemeTokens.fontSize` 默认 `12`，并随全局字号倍率缩放。

## 无障碍

触发项提供按钮语义、可见状态、自动生成的提示和激活操作；可用 `accessibilityLabel`、`accessibilityHint` 和焦点 ref 补充信息。气泡提供 tooltip 角色。由于气泡设置为不可交互，请勿将操作控件放入 `content`。

## 边界与未支持 API

`Tooltip` 面向简短、只读提示。需要交互内容时使用 `Popover`。受控模式下，回调只报告状态请求，不会替调用方更新 `visible`。

## 示例

- [Fixture 总览](../../../../packages/tsuki/src/tooltip/__fixtures__/overview.tsx)
- [基础提示与自动关闭](../../../../packages/tsuki/src/tooltip/__fixtures__/examples/basic.tsx)
- [位置与富文本](../../../../packages/tsuki/src/tooltip/__fixtures__/examples/placements.tsx)
- [滚动中的锚点](../../../../packages/tsuki/src/tooltip/__fixtures__/examples/scrolling.tsx)
- [主题与 NativeWind](../../../../packages/tsuki/src/tooltip/__fixtures__/examples/theme.tsx)
