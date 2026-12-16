# Loading 加载

## 介绍

`Loading` 用于表示尚未完成的异步工作，提供圆弧和八段旋转两种不确定进度指示器，可搭配说明文字横向或纵向排列。

## 引入

从 `@ftsukic/tsuki` 导入组件：

```tsx
import { Loading } from '@ftsukic/tsuki'

export function SavingState() {
  return <Loading accessibilityLabel="正在保存">正在保存</Loading>
}
```

## 代码演示

下方示例均来自组件的规范 Fixture；Playground 总览每次展示一个独立场景。

## API

`LoadingProps` 继承 React Native `ViewProps`，并重新定义 `children`、`style` 和 `className`。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 可选说明内容。字符串和数字会使用 Tsuki `Text` 渲染；其他节点按原样显示。 |
| `type` | `LoadingType` | `'circular'` | 指示器样式：`'circular'` 圆弧，或 `'spinner'` 八段旋转图标。 |
| `size` | `number` | 主题值 `24` | 指示器直径，单位为 React Native 布局点。 |
| `color` | `ColorValue` | `semantic.colorPrimary` | 指示器颜色。 |
| `vertical` | `boolean` | `false` | 为 `true` 时将说明文字放在指示器下方；默认横向排列。 |
| `textColor` | `ColorValue` | `semantic.colorMuted` | 内部渲染的字符串或数字说明文字颜色。 |
| `textSize` | `number` | 主题值 `13` | 内部渲染的字符串或数字说明文字字号。 |
| `className`、`style` | `string`、`StyleProp<ViewStyle>` | — | 分别设置根 View 的 NativeWind 类名和原生样式。 |
| `classNames`、`styles` | `LoadingClassNames`、`LoadingStyles` | — | 分别设置语义插槽类名和原生样式；支持 `root`、`indicator`、`text`。 |

其他 React Native `ViewProps`（包括 `testID` 与无障碍属性）会传给根 View。组件 ref 指向该根 View。

## 样式与主题

可在最近的 `TsukiProvider` 或 `ConfigProvider` 中覆盖 `components.Loading`：

| Token      |   默认值 | 说明                                                  |
| ---------- | -------: | ----------------------------------------------------- |
| `size`     |     `24` | 指示器直径。                                          |
| `textSize` |     `13` | 内部说明文字字号。                                    |
| `gap`      |      `8` | 指示器和说明文字之间的间距。                          |
| `duration` | `800` ms | 指示器旋转一周的时长，并受 Theme Motion policy 缩放。 |

`textSize` 会随全局 `typography.fontScale` 缩放。颜色由 `semantic.colorPrimary`、`semantic.colorMuted` 等语义 token 提供，也可通过 `color` 和 `textColor` 单独设置。NativeWind v4 与 v5 提供 `w-tsuki-loading`、`h-tsuki-loading`、`gap-tsuki-loading-gap`、`text-tsuki-loading-text` 和 `duration-tsuki-loading`。

`styles.root` 先于 `style` 应用；`styles.indicator` 设置指示器容器，`styles.text` 设置内部生成的文字。`className` 用于根节点，`classNames` 可分别覆盖 `root`、`indicator`、`text` 插槽。

## 无障碍

根节点默认使用 `accessibilityRole="progressbar"` 和 `accessibilityState={{ busy: true }}`。调用方可覆盖这两个属性。视觉指示器不会单独进入无障碍导航；当周边内容不能说明加载对象时，应提供清晰的 `accessibilityLabel`。

## 边界与未支持 API

`Loading` 只表达不确定进度，没有百分比或数值进度 API，也不提供成功、失败等结果状态。`textColor` 和 `textSize` 只作用于字符串或数字子项；自定义 React 节点需自行设置文字样式。循环动画遵循当前 Theme 的 Motion 设置和系统减少动态效果偏好。

## 示例

- [Playground 总览](../../../../packages/tsuki/src/loading/__fixtures__/overview.tsx)
- [基础用法](../../../../packages/tsuki/src/loading/__fixtures__/examples/basic.tsx)
- [指示器类型](../../../../packages/tsuki/src/loading/__fixtures__/examples/types.tsx)
- [尺寸](../../../../packages/tsuki/src/loading/__fixtures__/examples/sizes.tsx)
- [颜色](../../../../packages/tsuki/src/loading/__fixtures__/examples/colors.tsx)
- [垂直布局](../../../../packages/tsuki/src/loading/__fixtures__/examples/vertical.tsx)
- [动态效果](../../../../packages/tsuki/src/loading/__fixtures__/examples/motion.tsx)
- [主题覆盖](../../../../packages/tsuki/src/loading/__fixtures__/examples/theme.tsx)
