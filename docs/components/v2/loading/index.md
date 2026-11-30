# Loading

`Loading` displays an indeterminate progress indicator. It renders a rotating circular arc by default, or an eight-segment spinner with `type="spinner"`.

```tsx
import { Loading } from '@ftsukic/tsuki'

;<Loading>Loading</Loading>
```

See the canonical [basic example](../../../../packages/tsuki/src/loading/__fixtures__/examples/basic.tsx). The [Loading overview](../../../../packages/tsuki/src/loading/__fixtures__/overview.tsx) combines all examples.

## Types and layout

- `type` is `'circular'` by default and also accepts `'spinner'`.
- `size` is the indicator diameter in React Native layout points. It defaults to the `Loading.size` theme token.
- `vertical` stacks the indicator above its label. The default layout places them in a row.
- `color` sets the indicator color and defaults to the current theme's `colorPrimary`.
- `children` may be any React node. String and number children render through Tsuki `Text`; they inherit the text class context. Other nodes render as provided and can use the same context.
- `textColor` and `textSize` customize string or number labels. `textSize` defaults to the `Loading.textSize` theme token.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'circular' \| 'spinner'` | `'circular'` | Indicator shape. |
| `size` | `number` | Theme token `24` | Indicator diameter in layout points. |
| `color` | `ColorValue` | Theme `colorPrimary` | Indicator color. |
| `vertical` | `boolean` | `false` | Stacks the indicator and label vertically. |
| `textColor` | `ColorValue` | Theme `colorMuted` | Color for internally rendered text. |
| `textSize` | `number` | Theme token `13` | Font size for internally rendered text. |
| `children` | `ReactNode` | — | Optional label or custom content. |
| `className`, `style` | `string`, `StyleProp<ViewStyle>` | — | Apply to the root View. |
| `classNames`, `styles` | `LoadingClassNames`, `LoadingStyles` | — | Semantic overrides for `root`, `indicator`, and `text`. |

`Loading` inherits the remaining React Native `ViewProps`, including `testID` and accessibility labels. Its ref points to the root View. `styles.root` is applied before `style`; `styles.indicator` targets the indicator wrapper, and `styles.text` targets internally rendered text.

## Motion and accessibility

Both indicator types rotate on the UI runtime. The duration comes from `components.Loading.duration` (default `800` ms) and is scaled by the nearest Theme Motion policy. A disabled Motion policy, active Reduced Motion preference, or non-positive duration leaves the indicator still and does not start an infinite loop.

The root defaults to `accessibilityRole="progressbar"` and `accessibilityState={{ busy: true }}`. Callers can override either property. The visual indicator is hidden from accessibility navigation; provide a useful `accessibilityLabel` when the progress context is not clear from nearby content.

## Theme

`LoadingThemeTokens` can be overridden through `TsukiProvider` or `ConfigProvider`:

| Token      | Default | Description                            |
| ---------- | ------: | -------------------------------------- |
| `size`     |    `24` | Indicator diameter.                    |
| `textSize` |    `13` | Label font size.                       |
| `gap`      |     `8` | Space between the indicator and label. |
| `duration` |   `800` | One full rotation in milliseconds.     |

NativeWind v4 and v5 expose `w-tsuki-loading`, `h-tsuki-loading`, `text-tsuki-loading-text`, `gap-tsuki-loading-gap`, and `duration-tsuki-loading`. The component uses the current Theme tokens and semantic color classes by default.

```tsx
<ConfigProvider
  theme={{ components: { Loading: { size: 32, textSize: 15, gap: 12, duration: 600 } } }}
>
  <Loading type="spinner">Uploading</Loading>
</ConfigProvider>
```

`Button` retains its existing native `ActivityIndicator` loading state; it does not render `Loading` internally.

## Examples

- [Indicator types](../../../../packages/tsuki/src/loading/__fixtures__/examples/types.tsx)
- [Sizes](../../../../packages/tsuki/src/loading/__fixtures__/examples/sizes.tsx)
- [Vertical layout](../../../../packages/tsuki/src/loading/__fixtures__/examples/vertical.tsx)
- [Colors](../../../../packages/tsuki/src/loading/__fixtures__/examples/colors.tsx)
- [Theme override](../../../../packages/tsuki/src/loading/__fixtures__/examples/theme.tsx)
- [Motion policy](../../../../packages/tsuki/src/loading/__fixtures__/examples/motion.tsx)
