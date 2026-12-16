# Progress 进度条

## 介绍

`Progress` 用于展示任务完成进度，支持横向条形进度和基于 `react-native-svg` 的环形进度。进度值会钳制到 `0..100`，进度变化通过 Reanimated 平滑过渡，并遵循当前主题的 Motion 策略。

- [组件预览：Progress 的基础、环形、状态、文字和自定义示例。](../../../../packages/tsuki/src/progress/__fixtures__/overview.tsx)

## 引入

```tsx
import { Progress } from '@ftsukic/tsuki'
```

## 代码演示

- [基础条形进度：使用按钮增减百分比。](../../../../packages/tsuki/src/progress/__fixtures__/examples/basic.tsx)
- [环形进度：比较默认尺寸、自定义直径、描边宽度和端点形状。](../../../../packages/tsuki/src/progress/__fixtures__/examples/circle.tsx)
- [语义状态：展示 normal、success、warning、danger 对应颜色。](../../../../packages/tsuki/src/progress/__fixtures__/examples/status.tsx)
- [Pivot 文字：展示默认、自定义、ReactNode 以及隐藏文字的精简进度条。](../../../../packages/tsuki/src/progress/__fixtures__/examples/pivot.tsx)
- [语义样式与主题 token：覆盖 Progress token、显式颜色和命名插槽。](../../../../packages/tsuki/src/progress/__fixtures__/examples/custom.tsx)

## API

### Progress

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `percentage` | `number` | `0` | 当前进度。非有限值按 `0` 处理，超出范围时钳制到 `0..100`。 |
| `type` | `'line' \| 'circle'` | `'line'` | 横向条形或环形进度。 |
| `status` | `'normal' \| 'success' \| 'warning' \| 'danger'` | `'normal'` | 语义状态色，映射到 `colorPrimary` / `colorSuccess` / `colorWarning` / `colorDanger`。 |
| `color` | `ColorValue` | 状态色 | 进度部分与环形进度颜色；显式传入时优先于 `status`。 |
| `trackColor` | `ColorValue` | `semantic.colorFillStrong` | 轨道颜色。 |
| `strokeWidth` | `number` | line `height` / circle `circleStrokeWidth` | 条形高度或环形描边宽度；无效或非正数回退到 token。 |
| `strokeLinecap` | `'round' \| 'square'` | `'round'` | 条形圆角与环形描边端点形状。 |
| `size` | `number` | `circleSize` | 环形直径；条形模式忽略。 |
| `showPivot` | `boolean` | `true` | 是否显示百分比或自定义文字；设为 `false` 时渲染无文字纯进度条。 |
| `pivotText` | `ReactNode` | `${Math.round(percentage)}%` | 自定义 pivot 文字。标量、数组文本会安全包裹在 Tsuki `Text` 中。 |
| `pivotColor` | `ColorValue` | 当前进度色 | pivot 文字颜色。 |
| `accessibilityRole` / `accessibilityValue` | — | `progressbar` / `{ min: 0, max: 100, now }` | 由组件管理；根节点始终使用归一化后的百分比。 |
| `className` / `classNames` | `string` / `ProgressClassNames` | — | 根节点和语义插槽的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `ProgressStyles` | — | 根节点样式或语义插槽样式。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点，包括 `ref`、`testID`、`accessibilityLabel` 和布局事件。 |

`ProgressProps` 不接收 `children`；`accessibilityRole` 和 `accessibilityValue` 由组件管理。`ProgressSlot` 为 `root`、`rail`、`track`、`pivot`、`pivotText`、`circle`。`style` 只作用于根节点，优先级为：默认主题样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅 root）。

条形由 `rail`（轨道）和 `track`（进度部分）组成，`pivot` 承载文字；环形由 `circle` 包裹 SVG 圆环，`pivot` 在圆心居中显示文字。动画使用 `withTiming`，通过共享 Motion 配置遵循 `motion.enabled`、`reducedMotion` 和 `durationScale`；当 Reduced Motion 生效、动画关闭或时长为 `0` 时直接更新到目标值。

## 主题 Token

`ProgressThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Progress` 覆盖。Light / Dark 默认值相同：

| Token               | 默认值 | 说明                                       |
| ------------------- | ------ | ------------------------------------------ |
| `height`            | `6`    | 条形默认高度                               |
| `circleSize`        | `88`   | 环形默认直径                               |
| `circleStrokeWidth` | `6`    | 环形默认描边宽度                           |
| `pivotFontSize`     | `11`   | pivot 字号，随 `typography.fontScale` 缩放 |
| `pivotLineHeight`   | `16`   | pivot 行高，随 `typography.fontScale` 缩放 |
| `animationDuration` | `240`  | 进度更新动画时长（毫秒）                   |

```tsx
import { ConfigProvider, Progress } from '@ftsukic/tsuki'

;<ConfigProvider theme={{ components: { Progress: { height: 8, animationDuration: 320 } } }}>
  <Progress percentage={72} status="success" />
</ConfigProvider>
```
