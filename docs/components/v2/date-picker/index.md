# DatePicker v2

`DatePicker` adapts `Picker` into date, time, or combined date-time wheels. It accepts and emits JavaScript `Date` values. Put it inside `Popup` when the selection should appear in a modal panel; visibility and dismissal remain owned by `Popup` or the calling screen.

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `'date' \| 'time' \| 'datetime'` | `'date'` | Shows year/month/day, hour/minute, or all five columns. |
| `value` | `Date` | — | Controlled selection. |
| `defaultValue` | `Date` | current date and time | Initial uncontrolled selection. |
| `minDate` / `maxDate` | `Date` | — | Inclusive bounds. Date mode compares calendar days, datetime mode compares timestamps, and time mode uses the time-of-day in each bound. |
| `minuteStep` | `number` | `1` | Positive minute interval. Values not on the interval are omitted where possible; exact bounds remain selectable when the interval leaves no valid value. |
| `onChange` | `(value: Date) => void` | — | Called when a wheel changes. In controlled mode, the owner updates `value`. |
| `onConfirm` | `(value: Date) => void` | — | Called when the Picker confirm action is used. |
| `onCancel` | `() => void` | — | Called when the Picker cancel action is used. |
| `showToolbar`, `title`, `confirmButtonText`, `cancelButtonText` | `PickerProps` | Picker defaults | Configures the shared Picker toolbar. |
| `className`, `classNames`, `style`, `styles` | Picker semantic props | — | Root utility classes/native style and Picker semantic slot overrides. |

DatePicker inherits the remaining root `ViewProps` and wheel props from `Picker`. It forwards `PickerRef`. In date mode, emitted values use midnight; time mode retains the date portion from the current value and updates its time. Without bounds, the year wheel spans 10 years on either side of the current selection. Explicit bounds retain their full range; the Picker windows large columns so opening a large year range mounts only nearby rows.

```tsx
import { DatePicker } from '@ftsukic/tsuki'

;<DatePicker
  mode="datetime"
  defaultValue={new Date(2026, 5, 15, 9, 30)}
  minDate={new Date(2026, 5, 1)}
  maxDate={new Date(2026, 5, 30, 23, 59)}
  minuteStep={15}
/>
```

Wrap the component in `Popup` for bottom-sheet presentation. See [Popup composition](../../../../packages/tsuki/src/date-picker/__fixtures__/examples/popup.tsx).

## Examples

- [Playground Overview](../../../../packages/tsuki/src/date-picker/__fixtures__/overview.tsx)
- [Date and time modes](../../../../packages/tsuki/src/date-picker/__fixtures__/examples/modes.tsx)
- [Popup composition](../../../../packages/tsuki/src/date-picker/__fixtures__/examples/popup.tsx)
- [Large year range](../../../../packages/tsuki/src/date-picker/__fixtures__/examples/large-range.tsx)
