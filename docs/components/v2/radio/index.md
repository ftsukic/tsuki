# Radio 单选框

`Radio` 表示单个选择项，可独立使用，也可放入 `RadioGroup` 管理单一选中值。支持圆点、实心圆和方形指示器，以及按钮外观。

## 引入

```tsx
import { Radio, RadioGroup } from '@ftsukic/tsuki'
import { useState } from 'react'
import type { RadioValue } from '@ftsukic/tsuki'

export function AppearanceChoice() {
  const [value, setValue] = useState<RadioValue>('system')
  return (
    <RadioGroup value={value} onChange={setValue}>
      <Radio value="system">System</Radio>
      <Radio value="light">Light</Radio>
      <Radio value="dark">Dark</Radio>
    </RadioGroup>
  )
}
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/radio/__fixtures__/overview.tsx)
- [Cell 设置行](../../../../packages/tsuki/src/radio/__fixtures__/examples/basic.tsx)
- [指示器形状](../../../../packages/tsuki/src/radio/__fixtures__/examples/shapes.tsx)
- [RadioGroup](../../../../packages/tsuki/src/radio/__fixtures__/examples/group.tsx)
- [Options 数据](../../../../packages/tsuki/src/radio/__fixtures__/examples/options.tsx)
- [按钮变体](../../../../packages/tsuki/src/radio/__fixtures__/examples/button-variant.tsx)
- [禁用状态](../../../../packages/tsuki/src/radio/__fixtures__/examples/disabled.tsx)
- [主题覆盖](../../../../packages/tsuki/src/radio/__fixtures__/examples/theme.tsx)

## Radio API

`RadioProps` 继承 React Native `PressableProps`，并自行定义 `children`、`style`、`className` 和 `disabled`；其他 Pressable 属性传递到交互根节点。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 标签；字符串和数字会包装为 Tsuki Text。 |
| `checked` / `defaultChecked` | `boolean` | `false` | 独立 Radio 的受控值或初始值。在 RadioGroup 中，选中状态由组的 `value` 决定。 |
| `value` | `string \| number` | — | 在 RadioGroup 中标识该项；组内每项都应提供值。 |
| `disabled` | `boolean` | `false` | 禁用当前项；组禁用时所有子项也会禁用。 |
| `shape` | `'dot' \| 'round' \| 'square'` | `'dot'` | 圆点、实心圆或方形指示器。 |
| `labelPosition` | `'left' \| 'right'` | `'right'` | 标签相对指示器的位置。 |
| `variant` | `'default' \| 'button'` | `'default'` | `button` 使用按钮外观并隐藏独立指示器。 |
| `buttonVariant` | `ButtonVariant` | `'solid'` | 按钮外观的底层 Button 颜色变体。 |
| `iconSize` | `number` | 主题尺寸的 `65%`（至少 `10`） | round 或 square 选中标记的图标尺寸；dot 使用 `Radio.dotSize`。 |
| `checkedColor` | `ColorValue` | `semantic.colorPrimary` | 选中指示器颜色。 |
| `onChange` | `(checked: boolean) => void` | — | 未选中项被选择时调用 `onChange(true)`；再次按已选项不重复调用。 |
| `className` / `classNames` | `string` / `RadioClassNames` | — | 根 NativeWind 类名；语义槽为 `root`、`indicator`、`dot`、`label`。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `RadioStyles` | — | 根 Pressable 样式；`styles` 可分别设置根、指示器、圆点和标签。 |

## RadioGroup API

`RadioGroup` 支持 `Radio.Group` 复合写法，也可单独导入。`value` 为受控模式，`defaultValue` 为非受控初值；`onChange` 接收被选中的单个值。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Radio 子项；提供时优先于 `options`。 |
| `options` | `readonly RadioOption[]` | — | `{ value, label, disabled? }` 数据项；无 children 时生成 Radio。 |
| `value` / `defaultValue` | `RadioValue` | — | 当前选项或非受控初始选项。 |
| `disabled` | `boolean` | `false` | 禁用整组。 |
| `direction` / `gap` | `'vertical' \| 'horizontal'` / `number` | `'vertical'` / 主题 `groupGap` | 组方向和选项间距。 |
| `shape` / `labelPosition` | `RadioShape` / `RadioLabelPosition` | 子项默认值 | 向下传递给组内 Radio。 |
| `variant` / `buttonVariant` | `RadioVariant` / `ButtonVariant` | 子项默认值 / `'solid'` | 设置组内选项外观。 |
| `buttonLayout` | `'intrinsic' \| 'equal'` | `'intrinsic'` | `equal` 在 Flexbox 行中平均分配宽度。 |
| `buttonColumns` | `number` | `5` | 等宽布局每行的列数，会规范化为正整数。 |
| `onChange` | `(value: RadioValue) => void` | — | 选择新值时调用；再次选择当前值不会触发。 |
| `className` / `classNames` | `string` / `RadioGroupClassNames` | — | 根 View 的类名；唯一语义槽为 `root`。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `RadioGroupStyles` | — | 根 View 原生样式；ref 指向根 View。 |

公开类型包括 `RadioValue`、`RadioShape`、`RadioVariant`、`RadioOption`、`RadioProps`、`RadioGroupProps`、`RadioClassNames`、`RadioStyles` 和 `RadioGroupStyles`。

## 主题定制

通过 `theme.components.Radio` 覆盖 `RadioThemeTokens`：`size` 默认 `20`，`dotSize` 默认 `10`，`borderRadius` 默认 `6`，`gap` 默认 `8`，`groupGap` 默认 `12`，`disabledOpacity` 默认 `0.4`，`animationDuration` 默认 `160` 毫秒。选中颜色由 `semantic.colorPrimary` 提供。

## 无障碍与样式边界

单项默认角色为 `radio`，并合并 `selected` 和 `disabled` 状态；RadioGroup 默认角色为 `radiogroup` 并标记组的 disabled 状态。标签不可见时请提供 `accessibilityLabel`。组内的 `checked` 与 `defaultChecked` 不控制选择，组值是唯一选择来源。

`style` 作用于根 Pressable，`styles.indicator`、`styles.dot` 和 `styles.label` 作用于对应插槽；根 `style` 在 `styles.root` 后生效。组的 `style` 与 `styles.root` 作用于根 View。

## 相关文档

- [Switch](../switch/index.md)
- [Checkbox 与 CheckboxGroup](../checkbox/index.md)
- [Theme v2](../theme/index.md)
