# Dropdown v2

`Dropdown` anchors an options menu or custom panel to a trigger through the root Overlay Portal. The panel remains above scrolling and clipped parent views. Options support selection state, descriptions, icons, extras, disabled and danger states.

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Trigger element. `asChild` composes press behavior into one child. |
| `trigger` | `'press' \| 'manual'` | `'press'` | Press toggles visibility. Manual mode only measures the anchor and never intercepts child presses. |
| `visible` / `defaultVisible` | `boolean` | `false` | Controlled or initial uncontrolled visibility. |
| `onVisibleChange` | `(visible: boolean) => void` | — | Called when the component requests a visibility change. |
| `options` | `readonly DropdownOption[]` | `[]` | Rows with `value`, `label`, optional `description`, `icon`, `extra`, `disabled`, `danger`, `selected`, and `onPress`. |
| `selectedValue` | `string \| number` | — | Marks the matching row selected unless that option sets `selected`. |
| `onSelect` | `(option, index) => void` | — | Called for an enabled row press. The option's `onPress` runs first. |
| `renderOption` | `(option, index) => ReactNode` | — | Replaces a row's default content while retaining its press and accessibility behavior. |
| `content` | `ReactNode` | — | Custom panel content; when present, it takes precedence over `options`. |
| `empty` | `ReactNode` | `'No options'` | Content shown when there are no options and no custom panel. |
| `placement` / `offset` | `DropdownPlacement` / `number` | `'bottom'` / `6` | Anchor placement and gap. |
| `collisionPadding` / `avoidCollisions` | `DropdownCollisionPadding` / `boolean` | `8` / `true` | Viewport edge spacing and collision adjustment. |
| `scrollBehavior` / `repositionKey` | `DropdownScrollBehavior` / `string \| number` | `'follow'` / — | Follow or dismiss during tracked scrolling; change the key to remeasure after external layout changes. |
| `matchTriggerWidth` / `maxHeight` | `boolean` / `number` | `true` / `240` | Match the anchor width and bound the panel's nested scroll area. |
| `closeOnSelect` / `closeOnPressOutside` / `closeOnBack` | `boolean` | all `true` | Control dismissal after selection, outside press, and Android Back. |
| `disabled` | `boolean` | `false` | Disables the press trigger and all option rows. Manual mode leaves the child interactive. |
| `afterOpen` / `afterClose` | `() => void` | — | Called when the overlay transition completes. |
| `className` / `style` | `string` / `StyleProp<ViewStyle>` | — | Root anchor wrapper styles. |
| `classNames` / `styles` | `DropdownClassNames` / `DropdownStyles` | — | Semantic slots: `root`, `content`, `list`, `item`, `label`, `description`, `icon`, `extra`, `empty`, and `divider`. |
| `testID` | `string` | — | Test identifier for the trigger anchor wrapper. |

The trigger wrapper accepts `root` styling; the native `style` applies after `styles.root`. `content` styles the elevated panel and `list` styles the internal `ScrollView`. Option labels and primitive slot content are rendered inside Tsuki `Text`; custom JSX remains responsible for its own text styling. The trigger uses the button role and expanded state, while rows use the menuitem role with selected and disabled state. Theme colors use shared Tsuki semantic tokens and adapt to light and dark schemes. `DropdownThemeTokens` provides `labelFontSize: 14`, `descriptionFontSize: 12`, and `emptyFontSize: 14`, all scaled by the global typography setting.

```tsx
import { Dropdown, Text } from '@ftsukic/tsuki'

;<Dropdown options={[{ value: 'edit', label: 'Edit' }]}>
  <Text>Actions</Text>
</Dropdown>
```

## Examples

- [Playground Overview](../../../../packages/tsuki/src/dropdown/__fixtures__/overview.tsx)
- [Options menu](../../../../packages/tsuki/src/dropdown/__fixtures__/examples/basic.tsx)
- [Controlled custom content](../../../../packages/tsuki/src/dropdown/__fixtures__/examples/custom-content.tsx)
