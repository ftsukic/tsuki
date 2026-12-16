# Layout 24 栅格布局

## 概述

`Layout` 提供基于 24 栅格的 `Row` 与 `Col` 布局原语，用于快速组织水平分栏、等比自适应列、列偏移、响应式换行、水平/纵向间距与主轴/交叉轴对齐。布局为纯结构组件，不新增主题 Token，颜色由使用方的主题语义色决定。

- [查看预览：基础分栏、横纵 gutter、offset 偏移与对齐](../../../../packages/tsuki/src/layout/__fixtures__/overview.tsx)

## 示例

```tsx
import { Col, Row } from '@ftsukic/tsuki'

export function SplitRow() {
  return (
    <Row gutter={12}>
      <Col span={12}>Left</Col>
      <Col span={12}>Right</Col>
    </Row>
  )
}
```

## 典型示例

- [基础 24 栅格：12/12、8/8/8 与未传 span 的 `flex: 1` 等分列](../../../../packages/tsuki/src/layout/__fixtures__/examples/basic.tsx)
- [Gutter 间距：单值水平间距与二维 `[horizontal, vertical]` 间距](../../../../packages/tsuki/src/layout/__fixtures__/examples/gutter.tsx)
- [Offset 偏移：通过 `marginLeft` 百分比实现列偏移](../../../../packages/tsuki/src/layout/__fixtures__/examples/offset.tsx)
- [对齐与换行：`justify`、`align` 与 `wrap={false}`](../../../../packages/tsuki/src/layout/__fixtures__/examples/alignment.tsx)

## API

### Row

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `gutter` | `number \| [number, number]` | `0` | 单值为水平间距 `[horizontal, 0]`，数组为 `[horizontal, vertical]`；负值与非有限值钳制为 `0`。 |
| `wrap` | `boolean` | `true` | 对应 `flexWrap: 'wrap' \| 'nowrap'`。 |
| `justify` | `FlexStyle['justifyContent']` | `'flex-start'` | 主轴对齐。 |
| `align` | `FlexStyle['alignItems']` | `'stretch'` | 交叉轴对齐。 |
| `className` / `classNames` | `string` / `RowClassNames` | 无 | 根节点类名与 `root` 语义槽位。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `RowStyles` | 无 | 根节点样式覆写。 |
| 其他属性 | React Native `ViewProps` | 无 | 透传到根 View，支持 `ref` 转发。 |

`Row` 通过 context 向所有子 `Col` 传递 `[horizontalGutter, verticalGutter]`。当水平间距大于 0 时，`Row` 使用负 `marginHorizontal` 偏移，`Col` 外层添加对应 `paddingHorizontal`，保证行与容器边缘齐平且百分比列宽不会因 padding 掉行；纵向间距同理使用负 `marginVertical` 与子项 `paddingVertical`，跨平台兼容性稳定。

### Col

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `span` | `number` | 无 | 占 24 栅格比例，合法范围 `0..24`；`span === 0` 返回 `null`；未传或非有限值时使用 `flex: 1` 自适应等分。 |
| `offset` | `number` | `0` | 左侧偏移栏数，范围 `0..24`，通过 `marginLeft: `${(offset / 24) * 100}%`` 实现。 |
| `className` / `classNames` | `string` / `ColClassNames` | 无 | 根节点类名与 `root` / `content` 语义槽位。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `ColStyles` | 无 | `root` 为外层列容器，`content` 为内层内容容器。 |
| 其他属性 | React Native `ViewProps` | 无 | 透传到根 View，支持 `ref` 转发。 |

`Col` 的内容经 `renderTextContent` 安全渲染，字符串/数字会自动进入 Tsuki `Text`；内层 `content` 容器默认 `flexGrow: 1, flexShrink: 1, minWidth: 0`，可承载任意子组件。

## 样式与无障碍

- `Row` 只暴露 `root` 槽位；`Col` 暴露 `root` 与 `content` 槽位，均支持 `className`/`classNames` 与 `style`/`styles`。
- 容器背景、边框和文字颜色由使用方通过主题语义色/语义类名（如 `bg-tsuki-primary`、`bg-tsuki-fill`、`text-tsuki-foreground`）控制，自动适配 Light/Dark。
