# Picker v2

`Picker` presents one or more independently controlled wheel columns. Each column accepts primitive values or option objects; each wheel snaps to an item after scrolling. Use `DatePicker` for date and time fields.

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | `PickerColumns` | required | A single option column or an array of columns. Options are strings, numbers, or `{ label, value, disabled? }` objects. |
| `value` | `readonly (string \| number)[]` | — | Controlled selected value for each column. |
| `defaultValue` | `readonly (string \| number)[]` | first enabled option in each column | Initial uncontrolled selection. Missing or disabled values fall back to the first enabled option. |
| `onChange` | `(values, options) => void` | — | Called when a column changes. In controlled mode, the owner updates `value`. |
| `onConfirm` | `(values, options) => void` | — | Called by the confirm toolbar action or `PickerRef.confirm()`. |
| `onCancel` | `() => void` | — | Called by the cancel toolbar action or `PickerRef.cancel()`. |
| `itemHeight` | `number` | `44` | Height of each wheel option in points. |
| `visibleItemCount` | `number` | `5` | Visible rows (220px at the default 44px item height). The value is normalized to a positive odd number. |
| `showToolbar` | `boolean` | `true` | Shows cancel, title, and confirm actions. |
| `title` | `ReactNode` | — | Optional toolbar title. |
| `className` | `string` | — | Utility classes for the root. |
| `classNames` | `PickerClassNames` | — | Utility classes for `root`, `toolbar`, `title`, `action`, `body`, `column`, `option`, `optionLabel`, selected/disabled option states, and `indicator`. |
| `style` | `StyleProp<ViewStyle>` | — | Native style for the root, applied after `styles.root`. |
| `styles` | `PickerStyles` | — | Native styles for root, toolbar, wheel, option, state, and indicator slots. |

Picker inherits React Native `ViewProps` for the root, except `children`, `style`, and `className`, which it owns. `PickerRef` exposes `confirm()`, `cancel()`, `getSelectedValues()`, and `getSelectedOptions()`. Option buttons expose selected and disabled accessibility states. Each wheel is a snapping scroll view.

`className` and `style` target the root. `classNames` and `styles` target semantic slots; selected and disabled variants are applied after the base option slot. Defaults use Tsuki semantic colors and adapt to light and dark themes. The selected wheel row uses a pair of hairline rules and surrounding rows fade against the elevated surface. Large columns render a small scrolling window while preserving the full scroll range. `PickerThemeTokens.itemFontSize` and `toolbarFontSize` both default to `14` and follow global typography scaling.

```tsx
import { Picker } from '@ftsukic/tsuki'

;<Picker
  columns={[
    [
      { label: 'Small', value: 'small' },
      { label: 'Large', value: 'large' },
    ],
    [1, 2, 3],
  ]}
  defaultValue={['small', 2]}
/>
```

## Examples

- [Playground Overview](../../../../packages/tsuki/src/picker/__fixtures__/overview.tsx)
- [Basic wheel](../../../../packages/tsuki/src/picker/__fixtures__/examples/basic.tsx)
- [Semantic slots](../../../../packages/tsuki/src/picker/__fixtures__/examples/controlled.tsx)
