# Checkbox 复选框

`Checkbox` 支持独立布尔状态和多选分组。默认外观为方形指示框；也可以显示半选状态，或将每项渲染为按钮样式。

## 引入

```tsx
import { Checkbox, CheckboxGroup } from '@ftsukic/tsuki'
import { useState } from 'react'
import type { CheckboxValue } from '@ftsukic/tsuki'

export function NotificationChoices() {
  const [value, setValue] = useState<CheckboxValue[]>(['email'])
  return (
    <CheckboxGroup value={value} onChange={setValue}>
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="push">Push</Checkbox>
    </CheckboxGroup>
  )
}
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/checkbox/__fixtures__/overview.tsx)
- [Cell 设置行](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/basic.tsx)
- [形状](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/shapes.tsx)
- [半选状态](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/indeterminate.tsx)
- [CheckboxGroup](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/group.tsx)
- [全选与反选](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/toggle-all.tsx)
- [Options 数据](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/options.tsx)
- [按钮变体](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/button-variant.tsx)
- [主题覆盖](../../../../packages/tsuki/src/checkbox/__fixtures__/examples/theme.tsx)

## Checkbox API

`CheckboxProps` 继承 React Native `PressableProps`，并自行定义 `children`、`style`、`className` 和 `disabled`。其他 Pressable 属性传递到交互根节点。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 标签；字符串和数字会包装为 Tsuki Text。 |
| `checked` / `defaultChecked` | `boolean` | `false` | 独立 Checkbox 的受控值或初始值。在 `CheckboxGroup` 中，选中状态由组的 `value` 决定。 |
| `value` | `string \| number` | — | 在 CheckboxGroup 中标识该项；组内每个 Checkbox 都应提供唯一值。 |
| `indeterminate` | `boolean` | `false` | 显示半选减号，并报告无障碍 `checked: 'mixed'`。 |
| `disabled` | `boolean` | `false` | 阻止当前项切换；组禁用时所有子项也会禁用。 |
| `shape` | `'square' \| 'round'` | `'square'` | 指示框形状。 |
| `labelPosition` | `'left' \| 'right'` | `'right'` | 标签相对指示框的位置。 |
| `variant` | `'default' \| 'button'` | `'default'` | `button` 使用按钮外观并隐藏独立指示框。 |
| `buttonVariant` | `ButtonVariant` | `'solid'` | 按钮外观的底层 Button 颜色变体。 |
| `iconSize` | `number` | 主题尺寸的 `70%`（至少 `10`） | 复选标记或半选减号的图标尺寸。 |
| `checkedColor` | `ColorValue` | `semantic.colorPrimary` | 选中或半选指示框颜色。 |
| `onChange` | `(checked: boolean) => void` | — | 选中状态改变时调用。组内仅在组接受该次切换时调用。 |
| `className` / `classNames` | `string` / `CheckboxClassNames` | — | 根 NativeWind 类名；语义槽为 `root`、`indicator`、`label`。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `CheckboxStyles` | — | 根 Pressable 样式；`styles` 可分别设置根、指示框和标签。 |

## CheckboxGroup API

`CheckboxGroup` 支持 `Checkbox.Group` 复合写法，也可单独导入。组值为 `CheckboxValue[]`；`value` 为受控模式，`defaultValue` 为非受控初值。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Checkbox 子项；提供时优先于 `options`。 |
| `options` | `readonly CheckboxOption[]` | — | `{ value, label, disabled? }` 数据项；无 children 时生成 Checkbox。 |
| `value` / `defaultValue` | `CheckboxValue[]` | `[]` | 当前选择或非受控初值。组回调接收新的数组副本。 |
| `disabled` | `boolean` | `false` | 禁用整个组。 |
| `max` | `number` | — | 可选的最大选中数量；达到上限时阻止新选择。 |
| `direction` / `gap` | `'vertical' \| 'horizontal'` / `number` | `'vertical'` / 主题 `groupGap` | 组方向和项间距。 |
| `shape` / `labelPosition` | `CheckboxShape` / `CheckboxLabelPosition` | 子项默认值 | 向下传递给组内 Checkbox。 |
| `variant` / `buttonVariant` | `CheckboxVariant` / `ButtonVariant` | 子项默认值 / `'solid'` | 设置组选项的外观。 |
| `buttonLayout` | `'intrinsic' \| 'equal'` | `'intrinsic'` | `equal` 在 Flexbox 行中平均分配宽度。 |
| `buttonColumns` | `number` | `5` | 等宽布局每行的列数，会规范化为正整数。 |
| `onChange` | `(value: CheckboxValue[]) => void` | — | 接收组更新后的值数组。 |
| `className` / `classNames` | `string` / `CheckboxGroupClassNames` | — | 根 View 的类名；唯一语义槽为 `root`。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `CheckboxGroupStyles` | — | 根 View 原生样式。组 ref 提供 `toggleAll()`。 |

`toggleAll()` 不传参数时：若所有可操作项都已选中则取消这些项，否则选中它们。也可传入布尔值或 `{ checked, skipDisabled }`。children 模式依据已挂载子项；`options` 模式依据选项。全选逻辑会保留选项之外已有的值。`max` 同样约束全选新增项。

公开类型包括 `CheckboxValue`、`CheckboxShape`、`CheckboxVariant`、`CheckboxOption`、`CheckboxProps`、`CheckboxGroupProps`、`CheckboxGroupRef`、`CheckboxClassNames`、`CheckboxStyles` 和 `CheckboxGroupStyles`。Checkbox ref 指向 Pressable；CheckboxGroup ref 提供 `toggleAll`。

## 主题定制

通过 `theme.components.Checkbox` 覆盖 `CheckboxThemeTokens`：`size` 默认 `20`，`borderRadius` 默认 `4`，`gap` 默认 `8`，`groupGap` 默认 `12`，`disabledOpacity` 默认 `0.4`，`animationDuration` 默认 `160` 毫秒。选中颜色由 `semantic.colorPrimary` 提供。

## 无障碍与样式边界

单项默认角色为 `checkbox`，状态合并 `checked`（包括 `'mixed'`）和 `disabled`。标签不可见时请传入 `accessibilityLabel`。组本身不覆盖 View 的无障碍角色；每个 Checkbox 保持独立的 checkbox 语义。

`style` 作用于根 Pressable，`styles.indicator` 和 `styles.label` 作用于具名插槽；根 `style` 在 `styles.root` 后生效。组的 `style` 与 `styles.root` 作用于根 View。组件不提供表单校验或“全选”子组件。

## 相关文档

- [Switch](../switch/index.md)
- [Radio 与 RadioGroup](../radio/index.md)
- [Theme v2](../theme/index.md)
