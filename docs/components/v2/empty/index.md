# Empty

`Empty` describes a missing result, an unused area, or a recoverable failure. Import it and its types from `@ftsukic/tsuki`.

```tsx
import { Empty } from '@ftsukic/tsuki'

export function Example() {
  return <Empty image="search" title="No results" description="Try another search." />
}
```

`image` defaults to the `default` illustration. The built-in presets are `default`, `search`, `network`, and `error`; each uses the current theme semantic colors. Pass any React node for a custom image, or `null` to hide it. `imageAccessibilityLabel` makes a built-in illustration accessible; without a label it remains decorative. Custom image nodes keep their own accessibility semantics.

`title` and `description` accept text or React nodes. Scalar text in `title` is announced as a heading. `children` renders in the actions area and is intended for controls such as buttons. Other React Native `ViewProps`, including accessibility props and refs, are forwarded to the root.

| Prop | Description |
| --- | --- |
| `image` | Illustration preset, custom React node, or `null`; defaults to `default`. |
| `imageAccessibilityLabel` | Accessible name for a built-in illustration. |
| `title` | Main text or custom React node. |
| `description` | Supporting text or custom React node. |
| `children` | Optional bottom action area. |
| `className` / `classNames` | NativeWind classes for the root or named semantic slots. |
| `style` / `styles` | Native styles for the root or named semantic slots. |

The semantic slots are `root`, `image`, `title`, `description`, and `actions`. `style` applies to the root after `styles.root`; slot styles apply to their matching element. `className` overrides the root classes, while `classNames` can target each slot. Theme colors come from `useTsukiTheme`, so both `TsukiProvider` schemes and nested `ConfigProvider` semantic overrides are applied. `EmptyThemeTokens` provides `titleFontSize: 18` and `descriptionFontSize: 14`; both follow global typography scaling.

## Examples

- [Playground Overview](../../../../packages/tsuki/src/empty/__fixtures__/overview.tsx)
- [Image Presets](../../../../packages/tsuki/src/empty/__fixtures__/examples/presets.tsx)
- [Custom Content](../../../../packages/tsuki/src/empty/__fixtures__/examples/custom-content.tsx)
- [Actions](../../../../packages/tsuki/src/empty/__fixtures__/examples/actions.tsx)
- [Semantic Styles](../../../../packages/tsuki/src/empty/__fixtures__/examples/semantic-styles.tsx)
