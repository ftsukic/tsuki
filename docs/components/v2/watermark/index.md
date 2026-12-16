# Watermark

`Watermark` places a decorative repeated text or image layer over its children. The layer ignores touches and is hidden from accessibility services, so the content underneath stays interactive. Import the component and its types from `@ftsukic/tsuki`.

```tsx
import { Button, Watermark } from '@ftsukic/tsuki'

;<Watermark content="Tsuki Design">
  <Button onPress={() => {}}>Continue</Button>
</Watermark>
```

## Props

| Prop | Default | Description |
| --- | --- | --- |
| `content` | — | A string or readonly string array. Array items become separate centered lines within each tile. |
| `image` | — | React Native image source. When present, it takes priority over `content`. |
| `imageResizeMode` | `contain` | Resize mode passed to `Image`. |
| `width` / `height` | `120` / `64` | Tile dimensions in logical pixels. Invalid or non-positive values fall back to the theme token and then the built-in default. |
| `gapX` / `gapY` | `24` / `48` | Horizontal and vertical spacing between tiles. Negative values become zero. |
| `offsetX` / `offsetY` | `0` / `0` | Finite grid offsets in logical pixels. |
| `rotate` | `-22` | Tile rotation in degrees. Non-finite values use the theme token. |
| `opacity` | `0.15` light, `0.18` dark | Tile opacity, clamped to `0..1`. |
| `zIndex` | `1` | Overlay stacking order. |
| `staggered` | `true` | Shifts odd rows horizontally by half a tile period. Set `false` for aligned matrix rows. |
| `children` | — | Content displayed below the decorative overlay. Scalar text nodes are rendered safely inside Tsuki `Text`. |
| `onLayout` and other `ViewProps` | — | Forwarded to the root; `onLayout` is also used to size the grid. |
| `className` / `classNames` | — | NativeWind classes for the root or named semantic slots. |
| `style` / `styles` | — | Root style or named semantic slot styles. `style` takes precedence over `styles.root`. |

The slots are `root`, `overlay`, `mark`, `text`, and `image`. `style` targets the root; `styles` targets its named slots. Overlay layout stays absolute, covers the root, clips its contents, and uses the resolved `zIndex`.

## Theme tokens

`WatermarkThemeTokens` can be overridden through `ConfigProvider` or `TsukiProvider` under `components.Watermark`. Light defaults are `width: 120`, `height: 64`, `gapX: 24`, `gapY: 48`, `rotate: -22`, `opacity: 0.15`, `zIndex: 1`, `color: #1D2129`, `fontSize: 13`, and `lineHeight: 18`. Dark mode uses `opacity: 0.18` and `color: #F2F3F5`; other values match. Font size and line height follow global `typography.fontScale`, unless explicitly overridden. Text uses `typography.fontFamily` when supplied.

## Accessibility and behavior

The repeated overlay is decorative: it sets `pointerEvents="none"`, `accessible={false}`, `accessibilityElementsHidden`, and `importantForAccessibility="no-hide-descendants"`. Root accessibility props continue to be forwarded. The grid is measured from root `onLayout` and updates only when its width or height changes. Invalid dimensions fall back safely, non-finite offsets/rotation/z-index use safe defaults, and generated tiles are bounded by 32 rows, 32 columns, and 1000 total tiles. If there is no image and `content` is `undefined`, an empty string, an empty array, or only empty strings, children render without an overlay.

## Examples

- [Canonical Playground overview](../../../../packages/tsuki/src/watermark/__fixtures__/overview.tsx)
- [Basic text and touch-through](../../../../packages/tsuki/src/watermark/__fixtures__/examples/basic.tsx)
- [Multiline and staggered layout](../../../../packages/tsuki/src/watermark/__fixtures__/examples/multiline.tsx)
- [Scrollable content with a fixed watermark](../../../../packages/tsuki/src/watermark/__fixtures__/examples/scrollable.tsx)
- [Offline image watermark](../../../../packages/tsuki/src/watermark/__fixtures__/examples/image.tsx)
- [Layout controls](../../../../packages/tsuki/src/watermark/__fixtures__/examples/layout.tsx)
- [Semantic styles and theme tokens](../../../../packages/tsuki/src/watermark/__fixtures__/examples/custom.tsx)

Wrap `Watermark` in a fixed-height container or place it at the page root, then put a `ScrollView` inside it to scroll the content while the watermark stays fixed in the viewport.
