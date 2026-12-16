# Segmented v2

`Segmented` lets a user choose one value from a short set of options. Options can be strings, numbers, or objects with a label, value, optional icon, and disabled state.

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `readonly (string \| number \| SegmentedOption)[]` | required | Options to render. Object options accept `label`, `value`, `disabled`, `icon`, and `accessibilityLabel`. |
| `value` | `string \| number` | — | Controlled selection. |
| `defaultValue` | `string \| number` | first enabled option | Initial uncontrolled selection. An unmatched value falls back to the first enabled option. |
| `onChange` | `(value: string \| number) => void` | — | Called when a different enabled option is selected. In controlled mode, the owner updates `value`. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Option height, horizontal padding, and label size. |
| `block` | `boolean` | `false` | Stretches to the available width and gives each option an equal share. |
| `disabled` | `boolean` | `false` | Disables the whole control. Individual object options can also set `disabled`. |
| `className` | `string` | — | Utility classes for the root. |
| `classNames` | `SegmentedClassNames` | — | Utility classes for `root`, `indicator`, `option`, `selectedOption`, `disabledOption`, `icon`, `label`, `selectedLabel`, and `disabledLabel`. |
| `style` | `StyleProp<ViewStyle>` | — | Native style for the root, applied after `styles.root`. |
| `styles` | `SegmentedStyles` | — | Native styles for the root, indicator, option, icon, and label states (`label`, `selectedLabel`, `disabledLabel`). |

The component inherits React Native `ViewProps` for the root. It uses the `radiogroup` role on the root and the `radio` role on each option, with selected and disabled accessibility states. Use `accessibilityLabel` on an object option when its visible label does not provide a useful name.

`styles.label` and `classNames.label` apply to labels rendered from string or number options. `selectedLabel` applies after the base label style for the selected option, and `disabledLabel` applies to disabled options. This lets callers set unselected and selected colors independently without replacing theme defaults for other states. A custom `ReactNode` label controls its own text styling. The indicator's position and width follow the selected option; `styles.indicator` can customize its other native visual properties.

The active indicator moves with a Reanimated shared value. It follows the nearest Tsuki `MotionConfig` and reduced-motion setting; its first position is applied without animation. Color styling uses shared semantic theme variables, so the control works with light and dark themes through `TsukiProvider` and `ConfigProvider`. `SegmentedThemeTokens` includes `smallFontSize: 12`, `fontSize: 14`, and `largeFontSize: 14`; the global typography scale applies to each size.

```tsx
import { Segmented } from '@ftsukic/tsuki'

;<Segmented
  options={[
    { label: 'All', value: 'all' },
    { label: 'Unread', value: 'unread' },
    { label: 'Archived', value: 'archived', disabled: true },
  ]}
  defaultValue="all"
/>
```

## Examples

- [Playground Overview](../../../../packages/tsuki/src/segmented/__fixtures__/overview.tsx)
- [Basic](../../../../packages/tsuki/src/segmented/__fixtures__/examples/basic.tsx)
- [Object options](../../../../packages/tsuki/src/segmented/__fixtures__/examples/object-options.tsx)
- [Sizes and block layout](../../../../packages/tsuki/src/segmented/__fixtures__/examples/sizes-and-block.tsx)
