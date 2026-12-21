# Space 间距

## 介绍

Space 用于排列一组兄弟元素，提供方向、原生 `gap`、换行和交叉轴对齐能力。

- [组件预览：Space 的横向、纵向、换行和对齐示例。](../../../packages/tsuki/bak/src/space/__fixtures__/overview.tsx)

## 引入

```tsx
import { Space } from '@ftsukic/tsuki'
```

## 代码演示

- [横向间距：横向排列一组操作项。](../../../packages/tsuki/bak/src/space/__fixtures__/examples/basic.tsx)

- [纵向间距：纵向堆叠内容并保持固定 gap。](../../../packages/tsuki/bak/src/space/__fixtures__/examples/vertical.tsx)

- [换行和对齐：启用 wrap 并设置交叉轴对齐。](../../../packages/tsuki/bak/src/space/__fixtures__/examples/wrap.tsx)

## API

### Space

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 分别映射为根 View 的 `flexDirection: 'row'` 和 `'column'`。 |
| gap | `number` | — | 直接应用到根 View 的原生 `gap`。 |
| wrap | `boolean` | `false` | 是否允许子项换行。 |
| align | `FlexStyle['alignItems']` | — | 交叉轴对齐方式。 |
| style | `StyleProp<ViewStyle>` | — | Space 根 View 样式；用户样式最后合并，可覆盖默认布局值。 |
| 其他 ViewProps | `ViewProps` | — | 例如 `testID`、`accessibilityLabel` 和 `onLayout`。 |

Space 不提供 `justify`；需要复杂的主轴分布时，给 React Native `View` 设置 `justifyContent`。Space 不克隆或改写 children，也不使用 Layout Context。`gap` 的可用性遵循当前 React Native 平台实现。

### 无障碍与主题

Space 是布局容器，不自动增加无障碍 role。它没有专用主题 token，视觉样式通过 `style` 和子组件主题控制。
