# Space 间距布局

Space 在單一 React Native View 中排列子節點，提供方向、間距、換行與交叉軸對齊。子節點仍直接參與原生 Flexbox 布局。

## 引入

```tsx
import { Space, Text } from '@ftsukic/tsuki'
import type { SpaceProps } from '@ftsukic/tsuki'

;<Space gap={8}>
  <Text>编辑</Text>
  <Text>分享</Text>
</Space>
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/space/__fixtures__/overview.tsx)
- [水平间距](../../../../packages/tsuki/src/space/__fixtures__/examples/basic.tsx)
- [NativeWind 类名](../../../../packages/tsuki/src/space/__fixtures__/examples/custom-class.tsx)
- [垂直间距](../../../../packages/tsuki/src/space/__fixtures__/examples/vertical.tsx)
- [自动换行](../../../../packages/tsuki/src/space/__fixtures__/examples/wrap.tsx)
- [交叉轴对齐](../../../../packages/tsuki/src/space/__fixtures__/examples/align.tsx)

## API

`SpaceProps` 继承 React Native `ViewProps`，并额外支持 `className` 和布局属性。Space 的 ref 指向根 View。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 通过 `flex-row` 或 `flex-col` 设置主轴方向。 |
| `gap` | `number` | 不额外设置 | 以原生布局单位设置直接子节点之间的间距。 |
| `wrap` | `boolean` | `false` | 设置换行；`true` 使用 `flex-wrap`，否则使用 `flex-nowrap`。 |
| `align` | `FlexStyle['alignItems']` | 原生默认值 | 设置交叉轴对齐，支持 `flex-start`、`flex-end`、`center`、`stretch` 和 `baseline`。 |
| `className` | `string` | — | 根 View 的 NativeWind 类名。 |
| `style` | `ViewProps['style']` | — | 根 View 的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 会传递给同一个根 View。 |

`direction`、`wrap` 和 `align` 会生成 NativeWind 类名。只有 `gap` prop 会写入内联 `style`。样式顺序为默认布局类、布局 prop 类、`className` 和原生 `style`；如果 `className` 同时指定 `gap-*`，内联 `gap` prop 会覆盖它。最终的 `style` 按 `[propStyle, style]` 合并，因此显式 `style.gap` 又会覆盖 `gap` prop。

## 主题定制

Space 不定义组件主题 token。间距使用 React Native 布局单位，也可通过 `className` 和 `style` 设置。NativeWind 类名遵循宿主应用配置的 Tailwind 与 Tsuki 主题。

## 无障碍

Space 不新增无障碍角色或语义；根 View 的无障碍属性传给原生 View，子节点保留各自语义。需要复杂主轴分布或独立容器行为时，可直接传入原生 View 样式或在子节点外再包裹 View。

## 边界与未支持 API

Space 只控制自己的直接子节点，不会改写后代布局，也不提供主轴 `justifyContent` 专用 prop。使用 `className` 需要宿主应用加载对应版本的 Tsuki NativeWind bridge。
