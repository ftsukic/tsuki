# Calendar 日历

## 概述

`Calendar` 展示可选择的月网格或周条带，支持按钮与水平滑动手势翻页、`markedDates` 日期标记、自定义日额外内容，以及可选的月/周折叠切换（点击或竖向拖拽底部手柄）。

- [查看预览：月视图、周视图与可折叠月/周切换](../../../../packages/tsuki/src/calendar/__fixtures__/overview.tsx)

## 示例

```tsx
import { Calendar } from '@ftsukic/tsuki'

export function MeetingCalendar() {
  return (
    <Calendar
      collapsible
      defaultMode="month"
      defaultCurrentDate={new Date(2026, 5, 17)}
      markedDates={{ '2026-06-15': [{ label: 'Event' }] }}
    />
  )
}
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `mode` | `'month' \| 'week'` | 无 | 受控显示模式；传入时优先于内部状态。 |
| `defaultMode` | `'month' \| 'week'` | `'month'` | 非受控显示模式初始值；未传 `mode` 时保持原有默认月视图兼容。 |
| `onModeChange` | `(mode: CalendarMode) => void` | 无 | 点击折叠手柄或竖向拖拽切换月/周模式时触发。 |
| `collapsible` | `boolean` | `false` | 在网格底部渲染 `handle` / `handleBar` 指示条，支持点击与竖向拖拽在月/周视图间切换。 |
| `value` | `Date` | 无 | 受控选中日期。 |
| `defaultValue` | `Date` | 无 | 非受控初始选中日期。 |
| `currentDate` | `Date` | 无 | 受控可见月份/周锚点。 |
| `defaultCurrentDate` | `Date` | 选中日期或今天 | 非受控可见月份/周锚点。 |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1` | 每周起始日（周日为 `0`）。 |
| `weekdayLabels` | `readonly string[]` | 中文星期简称 | 按周日到周六提供，并按 `weekStartsOn` 旋转展示。 |
| `markedDates` | `Record<string, readonly CalendarMark[]>` | 无 | 为指定 `YYYY-MM-DD` 日期添加圆点/标签/内容。 |
| `disabledDate` | `(date: Date) => boolean` | 无 | 禁用指定日期。 |
| `renderDayExtra` | `(date: Date) => ReactNode` | 无 | 在日期单元格中渲染额外内容。 |
| `onChange` | `(date: Date) => void` | 无 | 选择可用日期时触发。 |
| `onCurrentDateChange` | `(date: Date) => void` | 无 | 点击翻页按钮、水平滑动或切换到周视图聚焦日期时触发。 |
| `className` / `classNames` | `string` / `CalendarClassNames` | 无 | 根节点与语义插槽类名，含 `handle`、`handleBar`、选中/今天/月外/禁用/标记等插槽。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `CalendarStyles` | 无 | 根节点与各语义插槽样式覆写。 |
| 其他属性 | React Native `ViewProps` | 无 | 透传到根 View，支持 `ref` 转发。 |

Calendar 默认继承 React Native `ViewProps`（除 `children`、`style`、`className` 由组件自有）。日期按本地日历日比较；主题 Token `CalendarThemeTokens` 提供 `headingFontSize: 16`、`weekdayFontSize: 12`、`dayFontSize: 14`、`navigationFontSize: 22`，并随全局字体缩放。样式颜色使用主题语义色，自动适配 Light/Dark。

### 手势与折叠规则

- `collapsible={false}` 时保持原有水平 `Gesture.Pan()` 行为：仅当 `|translationX| >= 48` 且明显大于纵向位移时翻页；所有 worklet 阈值均使用字面量，不在 Hermes UI 线程引用模块级常量。
- `collapsible={true}` 时同时支持水平翻页与竖向月/周切换：`|translationY| >= 32` 且 `|translationY| > |translationX| * 1.2` 时，上推（`translationY < 0`）切换为 `'week'`，下拉（`translationY > 0`）切换为 `'month'`。
- 折叠手柄为 `Pressable`，具备 `accessibilityRole="button"` 与随模式变化的 `accessibilityLabel`（`"收起为周视图"` / `"展开为月视图"`）；点击在月/周视图间切换。
- 切换到周视图时，若存在 `selectedValue` 且处于当前可见月份，则聚焦到选中日期所在周；否则聚焦 `visibleDate` 所在周，保证选中日期保持在可视周内。

## 典型示例

- [月视图与日期标记](../../../../packages/tsuki/src/calendar/__fixtures__/examples/month.tsx)
- [周视图与每周起始日](../../../../packages/tsuki/src/calendar/__fixtures__/examples/week.tsx)
- [可折叠月/周视图：点击或拖拽手柄切换](../../../../packages/tsuki/src/calendar/__fixtures__/examples/collapsible.tsx)
