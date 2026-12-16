# Swipe 轮播

## 介绍

`Swipe` 提供横向/纵向手势轮播，支持循环衔接、自动播放、懒渲染当前与相邻页、默认/自定义指示器以及 `prev()` / `next()` / `swipeTo()` 命令式控制。`Swipe.Item` 与具名导出的 `SwipeItem` 是同一组件。

- [组件预览：Swipe 的基础手势轮播与 ref 控制、自动轮播、纵向轮播和自定义页码指示器示例。](../../../../packages/tsuki/src/swipe/__fixtures__/overview.tsx)

## 引入

```tsx
import { useRef } from 'react'
import { Button, Swipe } from '@ftsukic/tsuki'
import type { SwipeRef } from '@ftsukic/tsuki'

export function Banner() {
  const ref = useRef<SwipeRef>(null)
  return (
    <Swipe ref={ref} style={{ height: 140 }}>
      <Swipe.Item style={{ backgroundColor: '#165DFF' }}>1</Swipe.Item>
      <Swipe.Item style={{ backgroundColor: '#00B42A' }}>2</Swipe.Item>
      <Button onPress={() => ref.current?.next()}>下一页</Button>
    </Swipe>
  )
}
```

## 代码演示

- [基础轮播与 ref 控制：三页手势轮播配合 `prev` / `next` / `swipeTo`。](../../../../packages/tsuki/src/swipe/__fixtures__/examples/basic.tsx)
- [自动轮播：每 3 秒自动切换，拖拽时暂停、松手恢复。](../../../../packages/tsuki/src/swipe/__fixtures__/examples/autoplay.tsx)
- [纵向轮播：纵向手势与右侧居中指示器。](../../../../packages/tsuki/src/swipe/__fixtures__/examples/vertical.tsx)
- [自定义页码指示器：通过 `renderIndicator` 渲染 `1 / 4` 计数胶囊。](../../../../packages/tsuki/src/swipe/__fixtures__/examples/custom-indicator.tsx)

## API

### Swipe

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 轮播页，通常为 `Swipe.Item` / `SwipeItem`。 |
| `vertical` | `boolean` | `false` | 横向或纵向轮播；纵向时手势轴、轨道与指示器位置同步切换。 |
| `width` / `height` | `number` | — | 显式容器尺寸；未传时由 `onLayout` 测量容器宽高，未测量到高度时使用 `120` 兜底。 |
| `initialSwipe` | `number` | `0` | 初始页索引，仅首次渲染生效；循环模式取模，非循环模式钳制到 `0..total-1`。 |
| `loop` | `boolean` | `true` | 首尾衔接循环切换；少于 2 页时自动失效。 |
| `autoplay` | `number` | `0` | 自动轮播间隔（毫秒）；`<= 0` 或非有限值关闭。拖拽开始时暂停，松手/取消后恢复。 |
| `duration` | `number` | 主题值 `300` ms | 切换动画时长，接入 `useMotionConfig`；Reduced Motion、Motion 关闭或 `durationScale = 0` 时直接切换无动画。 |
| `touchable` | `boolean` | `true` | 启用 RNGH `Gesture.Pan()` 手势跟手滑动与吸附。横向使用 `activeOffsetX([-10, 10])` 与 `failOffsetY([-10, 10])`，纵向相反，避免与页面滚动抢占。 |
| `lazyRender` | `boolean` | `false` | 开启时仅渲染当前页及相邻页内容（循环模式下首尾相邻），其余页保留空占位维持布局。 |
| `onChange` | `(index: number) => void` | — | 逻辑索引变化时回调，范围为 `0..total-1`。 |
| `showIndicators` | `boolean` | `true` | 是否显示默认指示器；少于 2 页时自动隐藏。 |
| `indicatorColor` | `ColorValue` | `semantic.colorPrimary` | 指示器前景色覆盖；激活点为不透明胶囊，未激活点为半透明圆点。 |
| `renderIndicator` | `(info: { activeIndex: number; total: number }) => ReactNode` | — | 完全自定义指示器内容，替代默认指示器。 |
| `className` / `classNames` | `string` / `SwipeClassNames` | — | 根节点与 `root`、`track`、`item`、`indicators`、`indicator`、`activeIndicator` 插槽的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `SwipeStyles` | — | 根节点样式与语义插槽样式；根优先级为默认 < `classNames.root` / `className` < `styles.root` < `style`。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点（含 `testID`、`onLayout` 等）；组件会与其自身的布局测量组合调用 `onLayout`。 |

默认指示器在横向模式下底部居中，在纵向模式下右侧居中。激活点宽度为 `indicatorActiveWidth`、高度为 `indicatorSize` 的全圆角胶囊；未激活点为 `indicatorSize` 圆点，使用同色半透明降低对比。页面视图外层默认对非当前页隐藏无障碍并禁用触摸；当前页保留调用方显式传入的无障碍属性。

### 命令式 Ref

```tsx
const ref = useRef<SwipeRef>(null)
ref.current?.prev()
ref.current?.next()
ref.current?.swipeTo(2, { immediate: true, emitChange: true })
```

`SwipeRef` 提供 `prev()`、`next()`、`swipeTo(index, options?)`。`options.immediate` 为 `true` 时跳过动画直接定位；`options.emitChange` 默认为 `true`，仅当逻辑索引实际改变时调用 `onChange`。非循环模式会钳制越界索引；循环模式会取模回绕。

### SwipeItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 页面内容；标量/数组文本会经 `renderTextContent` 安全包裹在 Tsuki `Text` 中。 |
| `className` / 其他 `ViewProps` | — | — | 透传到页面 View；`ref` 指向页面 View。`style` 作为单个页面样式，布局宽高与位移动画由 `Swipe` 的 `item` 几何控制。 |

## 主题 Token

`SwipeThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Swipe` 覆盖。Light / Dark 默认值相同：

| Token                  | 默认值 | 说明                                    |
| ---------------------- | ------ | --------------------------------------- |
| `duration`             | `300`  | 默认切换动画时长（毫秒），序列化为 `ms` |
| `indicatorSize`        | `6`    | 指示器圆点直径与高度                    |
| `indicatorActiveWidth` | `16`   | 激活指示器胶囊宽度                      |
| `indicatorGap`         | `6`    | 指示器间距                              |
| `indicatorOffset`      | `10`   | 指示器与底部/右侧边缘的距离             |

```tsx
import { ConfigProvider, Swipe } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      Swipe: { duration: 240, indicatorActiveWidth: 20, indicatorOffset: 16 },
    },
  }}
>
  <Swipe style={{ height: 140 }}>
    <Swipe.Item>1</Swipe.Item>
    <Swipe.Item>2</Swipe.Item>
  </Swipe>
</ConfigProvider>
```
