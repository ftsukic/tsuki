# PickerGroup 选择器组

## 概述

`PickerGroup` 将多个 Tsuki v2 `Picker` 或 `DatePicker` 串联为多步骤/标签页选择流程，提供统一顶部工具栏与标签栏，并支持 `nextStepText` 分步推进、末步汇总确认、受控/非受控激活标签、命令式 ref 操作以及跨标签页保留各步骤已选值。子选择器会自动注入 `showToolbar={false}` 并合并内部 ref，不丢失外部传入子 ref。

- [查看预览：双步骤日期范围、下一步推进与受控标签切换](../../../../packages/tsuki/src/picker-group/__fixtures__/overview.tsx)

## 示例

```tsx
import { DatePicker, PickerGroup } from '@ftsukic/tsuki'

export function DateRangePicker() {
  return (
    <PickerGroup
      title="选择日期"
      tabs={['开始日期', '结束日期']}
      nextStepText="下一步"
      onConfirm={(selections) => {
        console.log(selections.map((selection) => selection.values))
      }}
    >
      <DatePicker mode="date" defaultValue={new Date(2026, 8, 10)} />
      <DatePicker mode="date" defaultValue={new Date(2026, 8, 20)} />
    </PickerGroup>
  )
}
```

传入 `PickerGroup` 的子元素按位置与 `tabs` 对齐。所有步骤面板会保持挂载并具有真实布局宽高，切换标签时仅通过可见性/无障碍隐藏非激活面板，因此未访问过的步骤不会丢失已选值，Android 上的 `PickerColumn` 也能在首帧获得有效布局并完成定位。

## 典型示例

- [基础日期范围：开始/结束日期双步骤 `DatePicker` 与统一确认](../../../../packages/tsuki/src/picker-group/__fixtures__/examples/basic.tsx)
- [下一步推进：`nextStepText="下一步"` 分步切换并在末步汇总确认](../../../../packages/tsuki/src/picker-group/__fixtures__/examples/next-step.tsx)
- [受控标签切换：外部按钮控制 `activeTab` 与多列 `Picker` 步骤](../../../../packages/tsuki/src/picker-group/__fixtures__/examples/controlled.tsx)

## API

### PickerGroup

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | 无 | 与 `tabs` 位置对齐的 `Picker` / `DatePicker` 子选择器；支持 Fragment 与条件占位。 |
| `tabs` | `readonly ReactNode[]` | `[]` | 标签栏内容，同时决定步骤数量与汇总结果顺序。 |
| `activeTab` | `number` | 无 | 受控激活标签索引（会夹取到合法范围）。 |
| `defaultActiveTab` | `number` | `0` | 非受控初始激活标签。 |
| `onChange` | `(index: number) => void` | 无 | 点击标签或分步推进切换激活标签时触发。 |
| `nextStepText` | `ReactNode` | 无 | 非末步时右上角显示的下一步文案；点击只切换下一步，不触发确认。末步或无此文案时显示 `confirmButtonText`。 |
| `title` | `ReactNode` | 无 | 工具栏标题，绝对居中显示。 |
| `cancelButtonText` | `ReactNode` | `'取消'` | 左侧取消按钮文案。 |
| `confirmButtonText` | `ReactNode` | `'确定'` | 末步（或未提供 `nextStepText` 时）右侧确认按钮文案。 |
| `showToolbar` | `boolean` | `true` | 是否显示统一顶部工具栏；标签栏与内容始终渲染。 |
| `onConfirm` | `(selections: readonly PickerSelection[]) => void` | 无 | 末步确认时按步骤顺序汇总各选择器结果；每项为 `{ values, options }`。 |
| `onCancel` | `() => void` | 无 | 点击取消或调用 `cancel()` 时触发；不会调用子选择器的取消回调。 |
| `className` / `classNames` | `string` / `PickerGroupClassNames` | 无 | 根节点与语义槽位 `root`、`toolbar`、`title`、`action`、`tabs`、`tab`、`activeTab`、`tabLabel`、`activeTabLabel`、`indicator`、`content` 的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `PickerGroupStyles` | 无 | 样式覆盖；优先级为默认 < `classNames` < `styles` < `style`。 |
| 其他属性 | React Native `ViewProps` | 无 | 透传到根节点（如 `testID`、`accessibilityLabel`）。 |

### 选择结果与回退

- 子选择器已挂载时会读取其最新选择；确认时对每个子选择器调用 `confirm()`，因此子选择器自身的 `onConfirm` 也会收到一次回调。
- 如果某个步骤没有可用 ref（例如自定义包装组件）且仍是 `Picker` / `DatePicker` 形状，会回退读取其 `value`、`defaultValue` 或默认首个可用选项，避免未访问步骤产生空数组；完全缺失的子项会安全返回 `{ values: [], options: [] }`。
- 外部传入的子选择器 `ref` 会与内部 ref 合并；其他子 props（包括 `value`、`defaultValue`、`onChange`、`onConfirm`）保持不变。

### 命令式 Ref

```tsx
import { useRef } from 'react'
import { DatePicker, PickerGroup } from '@ftsukic/tsuki'
import type { PickerGroupRef } from '@ftsukic/tsuki'

const ref = useRef<PickerGroupRef>(null)
ref.current?.confirm()
ref.current?.cancel()
ref.current?.getSelectedValues()
ref.current?.getSelectedOptions()
```

`PickerGroupRef` 提供：

- `confirm()`：与点击右上角动作一致；非末步且存在 `nextStepText` 时推进到下一标签，否则汇总所有步骤并调用 `onConfirm`。
- `cancel()`：调用 `onCancel`，不调用子选择器的取消回调。
- `getSelectedValues()` / `getSelectedOptions()`：按步骤顺序返回各选择器的选中值与选中项数组。

### 无障碍

- 标签项使用 `accessibilityRole="tab"` 与 `accessibilityState.selected`；激活标签文字使用 `colorPrimary` 并带底部激活指示条，未激活标签文字使用 `colorMuted`。
- 非激活步骤面板设置 `accessibilityElementsHidden` 与 `importantForAccessibility="no-hide-descendants"`，避免读屏访问隐藏步骤。

## 主题 Token

`PickerGroupThemeTokens` 通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.PickerGroup` 覆盖。Light / Dark 默认值相同，字号 Token 自动随 `typography.fontScale` 缩放。

| Token            | 默认值 | 说明                                            |
| ---------------- | ------ | ----------------------------------------------- |
| `toolbarHeight`  | `44`   | 工具栏高度                                      |
| `tabHeight`      | `40`   | 标签栏及单个标签高度                            |
| `titleFontSize`  | `15`   | 标题字号（随 `fontScale` 缩放）                 |
| `actionFontSize` | `14`   | 取消/确认/下一步动作字号（随 `fontScale` 缩放） |
| `tabFontSize`    | `14`   | 标签文字字号（随 `fontScale` 缩放）             |

```tsx
import { ConfigProvider, PickerGroup } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      PickerGroup: {
        toolbarHeight: 48,
        tabHeight: 44,
        titleFontSize: 16,
        actionFontSize: 15,
        tabFontSize: 15,
      },
    },
  }}
>
  <PickerGroup tabs={['开始日期', '结束日期']} title="选择日期" />
</ConfigProvider>
```
