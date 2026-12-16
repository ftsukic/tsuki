# Slider 滑块

## 概述

`Slider` 用于在指定范围内选择单个数值，支持拖动、点击轨道、键盘/读屏调节、步长与刻度标签、反向布局、禁用和只读状态。拖动和点击手势基于 RNGH `Gesture.Pan()` 与 `Gesture.Tap()`，轨道和滑块位置由 Reanimated `SharedValue` 驱动，并遵循 `useMotionConfig()` 的 Motion 与 Reduced Motion 策略。

- [查看预览：基础用法、步长刻度、状态和主题定制](../../../../packages/tsuki/src/slider/__fixtures__/overview.tsx)

## 示例

```tsx
import { Slider } from '@ftsukic/tsuki'

export function VolumeSlider() {
  return <Slider accessibilityLabel="音量" defaultValue={30} />
}
```

使用手势前，宿主应用需要提供 `GestureHandlerRootView`；主题可以通过外层 `TsukiProvider` 或 `ConfigProvider` 提供。

## 典型示例

- [基础用法：受控与非受控数值，实时与完成回调](../../../../packages/tsuki/src/slider/__fixtures__/examples/basic.tsx)
- [步长与刻度：离散步长、刻度标签、反向布局与 `included={false}`](../../../../packages/tsuki/src/slider/__fixtures__/examples/step-marks.tsx)
- [状态：禁用、只读与退化的数值范围](../../../../packages/tsuki/src/slider/__fixtures__/examples/states.tsx)
- [定制外观：颜色、Token、语义样式、刻度与自定义滑块内容](../../../../packages/tsuki/src/slider/__fixtures__/examples/custom.tsx)

## API

### Slider

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | 无 | 受控值；渲染前会按范围与步长归一化。 |
| `defaultValue` | `number` | `min` | 非受控模式下的初始值。 |
| `min` / `max` | `number` | `0 / 100` | 数值范围。`max <= min` 时范围退化为单点且不可交互；非法值会安全回退。 |
| `step` | `number` | `1` | 从 `min` 开始的正步长；`max` 端点始终可选。非法或非正值回退为 `1`。 |
| `disabled` | `boolean` | `false` | 禁用交互，并以 `0.4` 透明度呈现。 |
| `readOnly` | `boolean` | `false` | 禁止用户交互，但保持正常视觉。 |
| `reverse` | `boolean` | `false` | 反向布局，将最小值放在右侧。 |
| `included` | `boolean` | `true` | 是否渲染从 `min` 到当前值的已填充轨道。 |
| `marks` | `Record<number, ReactNode>` | 无 | 刻度点和标签，键为数值位置；`null`、`undefined` 或 `''` 标签只渲染刻度点。 |
| `color` | `ColorValue` | `semantic.colorPrimary` | 已填充轨道和默认强调色。 |
| `trackColor` | `ColorValue` | `semantic.colorFillStrong` | 轨道背景色。 |
| `onChange` | `(value: number) => void` | 无 | 拖动、点击或无障碍调节导致数值变化时触发；相同值不会重复触发。 |
| `onChangeComplete` | `(value: number) => void` | 无 | 成功的手势或无障调节改变数值后触发；取消手势不触发。 |
| `renderThumb` | `(state: SliderThumbState) => ReactNode` | 无 | 自定义滑块内容，`state` 包含 `{ value, dragging, disabled, readOnly }`。 |
| `className` / `classNames` | `string` / `SliderClassNames` | 无 | 根节点与各语义插槽（`root`、`rail`、`track`、`thumb`、`mark`、`markLabel`）的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `SliderStyles` | 无 | 样式覆盖；优先级从低到高为默认样式 < `classNames` < `styles` < `style`。 |
| 其他属性 | React Native `ViewProps` | 无 | 其余属性透传到根 View（如 `testID`、`onLayout`、`accessibilityLabel`）。 |

滑块使用 `renderTextContent` 安全渲染刻度标签，字符串或数字标签会自动进入 Tsuki `Text`。刻度标签使用 `markFontSize` 与 `markLineHeight` Token，并随主题的 `typography.fontScale` 与 `fontFamily` 缩放和切换字体。

### 无障碍

根节点默认 `accessible`，`accessibilityRole="adjustable"`，并暴露 `accessibilityValue={{ min, max, now }}` 与 `accessibilityState.disabled`。可用时提供 `increment` / `decrement` 两个无障碍动作，每次按 `step` 调整并触发 `onChange`、`onChangeComplete`；递减时能从非网格的 `max` 回到前一个步长。其他自定义 `accessibilityActions` 会继续透传给用户的 `onAccessibilityAction`。

### 手势与动效

- 水平拖动使用 `Gesture.Pan()`，激活阈值为 `activeOffsetX([-4, 4])`；点击轨道使用 `Gesture.Tap()`，两者通过 `Gesture.Race` 协调。
- 轨道宽度与滑块位置由 Reanimated `SharedValue` 驱动；外部值变化通过 Motion Runtime 平滑过渡，Reduced Motion 或 Motion 关闭时直接跳到目标值。
- `max <= min`、`disabled`、`readOnly` 或尚未测量到轨道宽度时手势不会生效。

## 主题 Token

`SliderThemeTokens` 通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Slider` 覆盖。Light / Dark 默认值相同。

| Token            | 默认值 | 说明                               |
| ---------------- | ------ | ---------------------------------- |
| `railHeight`     | `4`    | 轨道高度与圆角基准                 |
| `thumbSize`      | `22`   | 滑块直径，同时决定根节点水平内边距 |
| `touchHeight`    | `36`   | 轨道区域触控高度                   |
| `markSize`       | `8`    | 刻度点直径                         |
| `markFontSize`   | `12`   | 刻度标签字号，随 `fontScale` 缩放  |
| `markLineHeight` | `16`   | 刻度标签行高，随 `fontScale` 缩放  |

```tsx
import { ConfigProvider, Slider } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      Slider: { railHeight: 6, thumbSize: 26, touchHeight: 40, markFontSize: 13 },
    },
  }}
>
  <Slider defaultValue={40} marks={{ 0: '0', 50: '50', 100: '100' }} />
</ConfigProvider>
```
