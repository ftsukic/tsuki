# FloatingPanel 浮动面板

## 概述

`FloatingPanel` 是固定在容器底部或顶部的可拖动面板，支持多高度锚点、磁吸停靠、速度投影、拖拽越界阻尼、受控/非受控高度、命令式高度控制、安全区适配、遮罩关闭以及语义样式插槽。手势基于 RNGH `Gesture.Pan()`，高度变化由 Reanimated `SharedValue` 与弹簧动画驱动，并遵循 `useMotionConfig()` 的 Motion 与 Reduced Motion 策略。

- [查看预览：基础用法、锚点与命令式高度、定制头部和主题](../../../../packages/tsuki/src/floating-panel/__fixtures__/overview.tsx)

## 示例

```tsx
import { FloatingPanel, Text } from '@ftsukic/tsuki'
import { View } from 'react-native'

export function PanelPreview() {
  return (
    <View style={{ position: 'relative', height: 360, overflow: 'hidden' }}>
      <FloatingPanel anchors={[100, 220, 320]}>
        <View style={{ padding: 20 }}>
          <Text>Panel content</Text>
        </View>
      </FloatingPanel>
    </View>
  )
}
```

组件使用绝对定位铺满最近的非静态定位父容器，因此需要把 `FloatingPanel` 放在 `position: 'relative'`（或同等定位）的预览区域内；手势使用前，宿主应用需要提供 `GestureHandlerRootView`。

## 典型示例

- [基础用法：在固定尺寸的相对定位容器内拖动三锚点面板](../../../../packages/tsuki/src/floating-panel/__fixtures__/examples/basic.tsx)
- [锚点与实时高度：通过 `FloatingPanelRef.setHeight` 在锚点之间切换并展示实时高度](../../../../packages/tsuki/src/floating-panel/__fixtures__/examples/anchors.tsx)
- [定制头部与主题：自定义 `header`、Token、类名覆盖与语义样式](../../../../packages/tsuki/src/floating-panel/__fixtures__/examples/custom.tsx)

## API

### FloatingPanel

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | 无 | 面板内容，安全经 `renderTextContent` 渲染；字符串/数字会自动进入 Tsuki `Text`。 |
| `header` | `ReactNode` | 默认拖拽条 | 自定义头部内容，会替换默认拖拽条；提供后不再暴露默认手柄的无障碍调节角色。 |
| `height` | `number` | 无 | 受控高度；父组件需要在 `onHeightChange` 中回写，否则拖拽结束后会对齐回 `height`。 |
| `defaultHeight` | `number` | 第一个锚点 | 非受控初始高度，会被限制在最小与最大锚点之间。 |
| `visible` | `boolean` | 无 | 省略时始终可见；显式 `false` 时不渲染任何内容。 |
| `onHeightChange` | `(height: number) => void` | 无 | 拖动过程、吸附停靠或命令式修改导致高度变化时触发。 |
| `onHeightChangeEnd` | `(height: number) => void` | 无 | 拖动停靠到最终高度后触发。 |
| `onVisibleChange` | `(visible: boolean) => void` | 无 | 遮罩关闭请求且未提供 `onRequestClose` 时以 `false` 触发。 |
| `onRequestClose` | `() => void` | 无 | 遮罩关闭请求优先回调；未提供时回退到 `onVisibleChange(false)`。 |
| `overlay` | `boolean` | `false` | 是否在面板后方渲染遮罩。 |
| `closeOnPressOverlay` | `boolean` | `false` | 点击遮罩时是否发起关闭请求。 |
| `onPressOverlay` | `(event: GestureResponderEvent) => void` | 无 | 点击遮罩时先触发的事件回调。 |
| `anchors` | `readonly number[]` | 窗口高度派生 | 高度锚点；过滤非有限与非正数并升序去重。默认 `[100, round(windowHeight * 0.45), round(windowHeight * 0.78)]`。 |
| `placement` | `'bottom' \| 'top'` | `'bottom'` | 面板固定在底部或顶部；圆角、边框与内容顺序随方向适配。 |
| `bottomOffset` | `number` | `0` | 仅底部模式生效，面板容器距离底部的距离（负值按 0 处理）。 |
| `safeAreaInsetBottom` | `boolean` | `true` | 底部模式下是否把 `SafeAreaInsetsContext` 的底部 inset 作为内容底部内边距。 |
| `safeAreaInsetTop` | `boolean` | `false` | 顶部模式下是否把顶部 inset 作为内容顶部内边距。 |
| `draggable` | `boolean` | `true` | 是否允许通过头部拖动面板；关闭后也不暴露默认手柄的调节动作。 |
| `magnetic` | `boolean` | `true` | 松手后是否按速度投影吸附到最近锚点；关闭后停留在边界内的当前高度。 |
| `contentDraggable` | `boolean` | `false` | 是否允许从内容区域拖动面板。 |
| `className` / `classNames` | `string` / `FloatingPanelClassNames` | 无 | 根节点与语义插槽 `container`、`root`、`header`、`bar`、`content` 的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `FloatingPanelStyles` | 无 | 样式覆盖；`style` 指向根节点，`styles` 可分别覆盖各语义插槽。高度始终由组件控制。 |
| 其他属性 | React Native `ViewProps` | 无 | 透传到根节点（如 `testID`、`accessibilityLabel`）。 |

### 锚点与拖动规则

- 未传入 `anchors`、传入空数组或全部为非法值时，使用基于 `useWindowDimensions().height` 的三个默认锚点。
- 拖动时高度在最小与最大锚点之外按 `0.2` 阻尼系数做橡皮筋效果；松手后回到合法范围。
- `magnetic={true}` 时松手目标为 `visualHeight + velocityY * direction * 0.2` 的最近锚点，速度方向与高度增长方向按 `placement` 适配；距离相同时倾向较大的锚点。
- `magnetic={false}` 时松手只把高度夹回 `[minAnchor, maxAnchor]`，保留任意高度。
- 弹簧停靠遵循 `useMotionConfig()`：Reduced Motion、Motion 关闭或 `durationScale <= 0` 时直接落到目标高度，不执行 `withSpring`。

### 命令式 Ref

```tsx
import { useRef } from 'react'
import { FloatingPanel } from '@ftsukic/tsuki'
import type { FloatingPanelRef } from '@ftsukic/tsuki'

const ref = useRef<FloatingPanelRef>(null)
ref.current?.setHeight(220)
ref.current?.setHeight(100, { immediate: true })
```

`FloatingPanelRef.setHeight(height, options?)` 会把目标高度限制在锚点范围内，默认使用基于 `animationDuration` 的过渡动画（受 Motion 策略与 `durationScale` 影响），`options.immediate` 为 `true` 或 Reduced Motion 时直接跳转。修改成功时会触发 `onHeightChange` 与 `onHeightChangeEnd`。

### 无障碍

默认拖拽手柄（未传入 `header` 且 `draggable`）暴露 `accessibilityRole="adjustable"`、`accessibilityValue={{ min, max, now }}` 以及 `increment` / `decrement` 动作，用于在相邻锚点间展开或收起。自定义 `header` 保留自身无障碍语义，组件不会把它合并为调节控件。

## 主题 Token

`FloatingPanelThemeTokens` 通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.FloatingPanel` 覆盖。Light / Dark 默认值相同。

| Token               | 默认值 | 说明                                                      |
| ------------------- | ------ | --------------------------------------------------------- |
| `borderRadius`      | `16`   | 面板保留在视口内侧的顶部（或顶部模式下的底部）圆角        |
| `headerHeight`      | `28`   | 头部/拖拽区域高度                                         |
| `barWidth`          | `36`   | 拖拽条宽度                                                |
| `barHeight`         | `4`    | 拖拽条高度与圆角基准                                      |
| `animationDuration` | `240`  | 命令式与受控高度过渡时长（毫秒），受 `durationScale` 缩放 |

面板背景使用 `semantic.colorSurfaceElevated`，拖拽条使用 `semantic.colorFillStrong`，边缘发丝线使用 `semantic.colorBorder`，遮罩使用 `semantic.colorOverlay`。

```tsx
import { ConfigProvider, FloatingPanel } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      FloatingPanel: {
        borderRadius: 20,
        headerHeight: 32,
        barWidth: 44,
        barHeight: 5,
        animationDuration: 300,
      },
    },
  }}
>
  <FloatingPanel anchors={[100, 200, 300]} safeAreaInsetBottom={false}>
    Content
  </FloatingPanel>
</ConfigProvider>
```
