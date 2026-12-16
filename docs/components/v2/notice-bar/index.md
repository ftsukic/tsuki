# NoticeBar 通知栏

## 介绍

`NoticeBar` 用于展示需要持续关注的消息通知，内置 warning、danger、info、success 四种语义色调，支持浅色与深色模式、跑马灯滚动、多行换行、可点击主体和可关闭操作。

- [组件预览：NoticeBar 的基础、色调、滚动换行、关闭交互和自定义示例。](../../../../packages/tsuki/src/notice-bar/__fixtures__/overview.tsx)

## 引入

```tsx
import { NoticeBar } from '@ftsukic/tsuki'
```

## 代码演示

- [基础通知：展示默认 warning 通知栏。](../../../../packages/tsuki/src/notice-bar/__fixtures__/examples/basic.tsx)
- [语义色调：对比 warning、danger、info、success。](../../../../packages/tsuki/src/notice-bar/__fixtures__/examples/tones.tsx)
- [滚动与换行：展示强制跑马灯以及 `wrapable` 多行文本。](../../../../packages/tsuki/src/notice-bar/__fixtures__/examples/scrollable.tsx)
- [关闭与点击：展示受控可见性、关闭回调和点击计数。](../../../../packages/tsuki/src/notice-bar/__fixtures__/examples/closable.tsx)
- [语义样式与主题 token：覆盖 NoticeBar token、显式颜色、自定义图标和命名插槽。](../../../../packages/tsuki/src/notice-bar/__fixtures__/examples/custom.tsx)

## API

### NoticeBar

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 自定义内容，优先于 `text`。标量、数组文本会安全包裹在 Tsuki `Text` 中。 |
| `text` | `ReactNode` | — | 未传入 `children` 时使用的通知文本。 |
| `tone` | `'warning' \| 'danger' \| 'info' \| 'success'` | `'warning'` | 语义色调。 |
| `color` | `ColorValue` | 当前色调语义前景色 | 文本与默认关闭图标的显式前景色覆盖。 |
| `backgroundColor` | `ColorValue` | 当前色调内置背景色 | 根节点的显式背景色覆盖。 |
| `leftIcon` | `ReactNode` | — | 左侧图标或内容。 |
| `rightIcon` | `ReactNode` | — | 右侧静态图标或内容。 |
| `closable` | `boolean` | `false` | 显示关闭按钮。传入 `onClose` 时也会默认显示关闭按钮。 |
| `closeAccessibilityLabel` | `string` | `'关闭'` | 关闭按钮的无障碍名称。 |
| `onClose` | `() => void` | — | 触发关闭后调用。 |
| `visible` | `boolean` | — | 受控可见性。 |
| `defaultVisible` | `boolean` | `true` | 非受控模式的初始可见性。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 关闭操作请求隐藏时调用 `false`。 |
| `wrapable` | `boolean` | `false` | 允许内容换行；`scrollable={true}` 时不会换行。 |
| `scrollable` | `boolean \| undefined` | `undefined` | `true` 强制横向循环滚动；`false` 禁止滚动；未设置时仅在内容溢出时自动滚动。 |
| `speed` | `number` | `60` | 跑马灯速度（px/s）；无效或非正数回退到默认值。 |
| `delay` | `number` | `1000` | 开始滚动前的延迟（毫秒）；负数按 `0` 处理，非有限值回退到默认值。 |
| `onPress` | `() => void` | — | 点击通知栏主体时调用；提供后主体无障碍角色为 `button`。 |
| `disabled` | `boolean` | `false` | 禁用点击和关闭操作，并降低整体透明度。 |
| `className` / `classNames` | `string` / `NoticeBarClassNames` | — | 根节点和语义插槽的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `NoticeBarStyles` | — | 根节点样式或语义插槽样式。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点，包括 `ref`、`testID`、无障碍属性和布局事件。 |

`NoticeBarSlot` 为 `root`、`body`、`content`、`text`、`leftIcon`、`rightIcon`、`closeAction`。`style` 只作用于根节点，优先级为：默认主题样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅 root）。

关闭按钮在 `closable` 为 `true` 或传入 `onClose` 时默认渲染，拥有独立的 `button` 语义和 `accessibilityLabel`。非受控模式下点击关闭会立即隐藏并触发 `onClose` 与 `onVisibleChange(false)`；受控模式下保持 `visible` 由父组件决定，同时触发相同回调。非点击态主体使用 `accessibilityRole="alert"` 与 `accessibilityLiveRegion="polite"`；点击态主体使用 `accessibilityRole="button"`。`disabled` 时主体和关闭按钮都不可操作。

## 主题与色调

Light 默认色调背景与前景色：

| tone      | 背景色    | 前景色    |
| --------- | --------- | --------- |
| `warning` | `#FFF7E8` | `#FF7D00` |
| `danger`  | `#FFE7E6` | `#F53F3F` |
| `info`    | `#E8F3FF` | `#165DFF` |
| `success` | `#E8FFEA` | `#00B42A` |

Dark 模式使用对应的低饱和深色背景与对应语义前景色。前景色读取当前主题语义 token，因此 `ConfigProvider` 的语义覆盖也会生效；`color` 与 `backgroundColor` 可分别显式覆盖。

`NoticeBarThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.NoticeBar` 覆盖。Light / Dark 默认值相同：

| Token               | 默认值 | 说明                                     |
| ------------------- | ------ | ---------------------------------------- |
| `minHeight`         | `40`   | 根节点最小高度                           |
| `paddingHorizontal` | `16`   | 水平内边距                               |
| `paddingVertical`   | `8`    | 垂直内边距                               |
| `fontSize`          | `14`   | 文本字号，随 `typography.fontScale` 缩放 |
| `lineHeight`        | `20`   | 文本行高，随 `typography.fontScale` 缩放 |
| `iconSize`          | `16`   | 默认关闭图标尺寸                         |

跑马灯使用 Reanimated 横向循环平移动画，并接入 `useMotionConfig`：Reduced Motion、关闭 Motion 或 `durationScale` 为 `0` 时降级为静止文本。
