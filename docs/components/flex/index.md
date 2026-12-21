# Flex 弹性布局

> 本页记录 Tsuki 1.x 历史 API。Tsuki v2 已移除 beta.1 的 `Flex` 兼容导出；v2 新代码可使用 React Native `View` 的 Flexbox 样式或 `Space`。

## 介绍

Flex 是对 React Native `View` Flexbox 的薄封装，直接使用原生 `gap`，适合一般的行列布局。

- [组件预览：Flex 的方向、换行、间距和对齐示例。](../../../packages/tsuki/bak/src/flex/__fixtures__/overview.tsx)

## 引入

```tsx
import { Flex } from '@ftsukic/tsuki'
```

## 代码演示

- [基础用法：使用 gap 排列横向兄弟元素。](../../../packages/tsuki/bak/src/flex/__fixtures__/examples/basic.tsx)

- [方向：比较 row 和 column 两种方向。](../../../packages/tsuki/bak/src/flex/__fixtures__/examples/directions.tsx)

- [换行：使用 wrap 允许横向子项换行。](../../../packages/tsuki/bak/src/flex/__fixtures__/examples/wrap.tsx)

- [对齐：组合 align 和 justify 完成工具栏布局。](../../../packages/tsuki/bak/src/flex/__fixtures__/examples/alignment.tsx)

## API

### Flex

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| direction | `'row' \| 'column'` | `'row'` | 主轴方向。 |
| wrap | `boolean` | `false` | 是否允许子项换行。 |
| gap | `number` | — | 直接传给 React Native `View` 的原生 gap。 |
| align | `FlexStyle['alignItems']` | — | 交叉轴对齐方式。 |
| justify | `FlexStyle['justifyContent']` | — | 主轴对齐方式。 |
| style | `StyleProp<ViewStyle>` | — | Flex 根 View 样式；用户样式最后合并，可覆盖默认布局值。 |
| 其他 ViewProps | `ViewProps` | — | 例如 `testID`、`accessibilityLabel` 和 `onLayout`。 |

Flex 不分析、克隆或改写 children，也不使用 Layout 的 24 栅格 Context。`gap` 的可用性和表现遵循当前 React Native 平台实现；需要 Vant 24 栅格时使用 `Row` / `Col`。

### 无障碍与主题

Flex 只是布局容器，不自动设置无障碍 role。交互子组件应自行提供语义；Flex 没有专用主题 token，视觉样式通过 `style` 和子组件主题控制。
