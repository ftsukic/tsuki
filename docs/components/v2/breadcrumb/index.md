# Breadcrumb

`Breadcrumb` shows a hierarchy path and emphasizes its current level. It is suited to mobile organization trees where the path can extend beyond the available width.

## Import

```tsx
import { Breadcrumb } from '@ftsukic/tsuki'
```

## Example

- [Playground overview](../../../../packages/tsuki/src/breadcrumb/__fixtures__/overview.tsx)
- [Organization path](../../../../packages/tsuki/src/breadcrumb/__fixtures__/examples/organization.tsx)

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly BreadcrumbItem[]` | required | Ordered path segments. Each item has `title`, optional `key`, `disabled`, `onPress`, and `accessibilityLabel`. |
| `separator` | `ReactNode` | `›` | Content between adjacent path segments. |
| `scrollable` | `boolean` | `true` | Uses a horizontal ScrollView and scrolls to the end when content size changes. |
| `maxItemWidth` | `number` | — | Maximum label width; labels use one line and truncate when needed. |
| `onItemPress` | `(item: BreadcrumbItem, index: number) => void` | — | Called after an item's own `onPress`; setting it makes enabled items pressable, including the current item. |
| `testID` | `string` | — | Test identifier applied to the root ScrollView or View. |
| `className` / `classNames` | `string` / `BreadcrumbClassNames` | — | Root class and semantic slots: `root`, `scrollContent`, `item`, `activeItem`, `disabledItem`, `label`, `activeLabel`, and `separator`. |
| `style` / `styles` | `StyleProp<ViewStyle>` / `BreadcrumbStyles` | — | Root style and native styles for the semantic slots. Label slots use `TextStyle`. |

The last item is the current level and is not pressable by default. An item's `onPress` or the component's `onItemPress` enables it; `disabled` prevents activation. Clickable segments use the `button` accessibility role and expose disabled/current state, while labels provide text semantics and optional accessible names.

Historical labels use the theme's muted foreground and the current label uses its primary foreground, so both adapt to light and dark themes. `style` applies to the root; `styles` targets named slots.
