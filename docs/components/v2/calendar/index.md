# Calendar v2

`Calendar` displays a selectable month grid or week strip. Use the previous/next buttons or swipe horizontally to navigate. `markedDates` adds colored dots or labels to individual days.

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `'month' \| 'week'` | `'month'` | Shows six month rows or one week row. |
| `value` | `Date` | — | Controlled selected day. |
| `defaultValue` | `Date` | — | Initial uncontrolled selected day. |
| `currentDate` | `Date` | — | Controlled visible month/week anchor. |
| `defaultCurrentDate` | `Date` | selected day or today | Initial visible month/week anchor. |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1` | First weekday, where Sunday is `0`. |
| `weekdayLabels` | `readonly string[]` | Chinese weekday initials | Labels ordered Sunday through Saturday; rotated to match `weekStartsOn`. |
| `markedDates` | `Record<YYYY-MM-DD, readonly CalendarMark[]>` | — | Marks each date with an optional color, accessible label, and content. |
| `disabledDate` | `(date: Date) => boolean` | — | Disables a day. |
| `renderDayExtra` | `(date: Date) => ReactNode` | — | Renders extra content in each day cell. |
| `onChange` | `(date: Date) => void` | — | Called when an enabled day is selected. |
| `onCurrentDateChange` | `(date: Date) => void` | — | Called when buttons or a horizontal swipe navigate. |
| `className`, `classNames`, `style`, `styles` | Calendar semantic props | — | Root utility classes/native style and semantic slot overrides, including selected, today, outside-month, disabled, and mark slots. |

Calendar inherits React Native `ViewProps` for its root, except `children`, `style`, and `className`, which it owns. Dates are compared by local calendar day. The selected day, today, outside-month days, and disabled days have separate semantic slots. Styling uses Tsuki theme colors for both light and dark schemes.

```tsx
import { Calendar } from '@ftsukic/tsuki'

;<Calendar mode="month" weekStartsOn={1} markedDates={{ '2026-06-15': [{ label: 'Event' }] }} />
```

## Examples

- [Playground Overview](../../../../packages/tsuki/src/calendar/__fixtures__/overview.tsx)
- [Month view and marks](../../../../packages/tsuki/src/calendar/__fixtures__/examples/month.tsx)
- [Week view and week start](../../../../packages/tsuki/src/calendar/__fixtures__/examples/week.tsx)
