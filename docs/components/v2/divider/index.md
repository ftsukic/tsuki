# Divider 分隔线

Divider 在水平或垂直排列的内容之间绘制主题分隔线。默认沿父容器的交叉轴拉伸，内缩值作用于与方向垂直的轴。

## 引入

```tsx
import { Divider, Space, Text } from '@ftsukic/tsuki'

;<Space gap={8} style={{ height: 32 }}>
  <Text>编辑</Text>
  <Divider orientation="vertical" inset={4} />
  <Text>分享</Text>
</Space>
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/divider/__fixtures__/overview.tsx)
- [基础分隔线](../../../../packages/tsuki/src/divider/__fixtures__/examples/basic.tsx)
- [NativeWind 类名](../../../../packages/tsuki/src/divider/__fixtures__/examples/custom-class.tsx)
- [颜色、厚度和缩进](../../../../packages/tsuki/src/divider/__fixtures__/examples/options.tsx)
- [方向](../../../../packages/tsuki/src/divider/__fixtures__/examples/orientation.tsx)
- [主题覆盖](../../../../packages/tsuki/src/divider/__fixtures__/examples/theme.tsx)

## API

`DividerProps` 继承 React Native `ViewProps` 并增加分隔线属性。ref 指向根 View。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 水平线设置高度，垂直线设置宽度。 |
| `color` | `ColorValue` | `semantic.colorBorder` | 线条背景色。 |
| `thickness` | `number` | `components.Divider.thickness` | 线条厚度；默认主题值为 `StyleSheet.hairlineWidth`。 |
| `inset` | `number` | `0` | 水平线设置左右外边距，垂直线设置上下外边距。 |
| `className` | `string` | — | 根 View 的 NativeWind 类名。 |
| `style` | `ViewProps['style']` | — | 根 View 的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 会传递到根 View；`pointerEvents` 默认是 `'none'`。 |

## 主题定制

通过 `TsukiProvider` 或 `ConfigProvider` 覆盖 `theme.components.Divider.thickness`，或调整语义 `colorBorder`。`DividerThemeTokens` 包含一个厚度 token：

| Token | 默认值 | 说明 |
| --- | --- | --- |
| `thickness` | `StyleSheet.hairlineWidth` | `--tsuki-divider-thickness`，按设备像素密度确定的默认线宽。 |

## 无障碍

Divider 默认是可访问的分隔符，语义角色为 `separator`，并默认设置 `pointerEvents="none"`。可通过 `role`、`accessibilityRole`、`accessible` 或 `pointerEvents` 显式覆盖相应原生行为。

## 边界与未支持 API

`color`、`thickness` 和 `inset` 会转成根 View 的内联样式，因此会覆盖冲突的 `className` 类。显式 `style` 位于这些 prop 样式之后，也会覆盖相同属性。水平分隔线通常放在纵向内容中，垂直分隔线放在横向内容中；如需固定主轴长度，请通过 `style` 设置。
