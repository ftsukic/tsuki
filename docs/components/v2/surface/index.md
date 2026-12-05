# Surface 表面容器

Surface 为内容提供主题背景、圆角、内边距、可选边框、间距和溢出裁剪。它基于 React Native View，容器是否可交互及其内部布局由调用方决定。

## 引入

```tsx
import { Surface, Text } from '@ftsukic/tsuki'
import type { SurfaceProps } from '@ftsukic/tsuki'

;<Surface bordered inset>
  <Text>账户内容</Text>
</Surface>
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/surface/__fixtures__/overview.tsx)
- [基础表面](../../../../packages/tsuki/src/surface/__fixtures__/examples/basic.tsx)
- [边框、颜色与间距](../../../../packages/tsuki/src/surface/__fixtures__/examples/bordered.tsx)
- [NativeWind 类名](../../../../packages/tsuki/src/surface/__fixtures__/examples/custom-class.tsx)
- [水平缩进](../../../../packages/tsuki/src/surface/__fixtures__/examples/inset.tsx)
- [溢出裁剪](../../../../packages/tsuki/src/surface/__fixtures__/examples/overflow.tsx)
- [内边距](../../../../packages/tsuki/src/surface/__fixtures__/examples/padding.tsx)
- [主题覆盖](../../../../packages/tsuki/src/surface/__fixtures__/examples/theme.tsx)

## API

`SurfaceProps` 继承 React Native `ViewProps` 并增加容器属性。ref 指向根 View。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `background` | `ColorValue` | `semantic.colorSurface` | 根容器背景色。 |
| `radius` | `number` | `components.Surface.borderRadius`（`12`） | 圆角，单位为 dp。 |
| `padding` | `number` | `components.Surface.padding`（`16`） | 四边内边距，单位为 dp。 |
| `gap` | `number` | 不额外设置 | 直接子节点之间的间距。 |
| `bordered` | `boolean` | `false` | 显示主题边框。启用时才应用 `borderColor` 和 `borderWidth` props。 |
| `borderColor` | `ColorValue` | `semantic.colorBorder` | 启用 `bordered` 后使用的边框颜色。 |
| `borderWidth` | `number` | `components.Surface.borderWidth` | 启用 `bordered` 后使用的边框宽度。 |
| `inset` | `boolean` | `false` | 使用 `mx-tsuki-surface` 添加主题水平外边距。 |
| `overflow` | `ViewStyle['overflow']` | `'hidden'` | 支持隐藏、可见或滚动溢出。滚动值通过原生样式应用。 |
| `className` | `string` | — | 根 View 的 NativeWind 类名。 |
| `style` | `ViewProps['style']` | — | 根 View 的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 会传递给根 View。 |

## 主题定制

可通过 `TsukiProvider` 或局部 `ConfigProvider` 覆盖 `theme.components.Surface` 与语义颜色。`SurfaceThemeTokens` 包含以下值：

| Token | 默认值 | 说明 |
| --- | --- | --- |
| `borderRadius` | `12` | `--tsuki-surface-border-radius`，默认圆角。 |
| `padding` | `16` | `--tsuki-surface-padding`，默认内边距。 |
| `borderWidth` | `StyleSheet.hairlineWidth` | `--tsuki-surface-border-width`，默认设备像素边框宽度。 |

默认背景和边框分别来自 `semantic.colorSurface`、`semantic.colorBorder`。`inset` 的水平间距使用表面内边距 token。NativeWind 主题包含静态边框宽度回退；原生默认值依据设备像素密度确定。

## 无障碍

Surface 本身不设置特定无障碍角色，也不改变子节点语义。需要交互时，请在内容中组合 Button 或其他控件，并为它们提供对应标签和状态。

## 边界与未支持 API

Surface 只有容器行为，不提供 `header`、`body` 或 `footer` 插槽；需要分区组合时使用 [Card](../card/index.md)。`background`、`radius`、`padding`、`gap`、`overflow` 及启用边框时的边框 props 会写入内联样式并覆盖冲突的类名。显式 `style` 在 prop 样式之后应用，并可进一步覆盖这些值。
