# Navbar

Navbar displays a page title, optional subtitle, and navigation actions. Import `Navbar` and its public types from `@ftsukic/tsuki`.

```tsx
import { Navbar } from '@ftsukic/tsuki'

export function Example() {
  return (
    <Navbar
      title="Profile"
      subtitle="Account settings"
      showBack
      backText="Back"
      onBack={() => undefined}
      rightContent={<MyAction />}
    />
  )
}
```

| Prop | Type | Default | Behavior |
| --- | --- | --- | --- |
| `title` | `ReactNode` | — | Main heading. Strings and numbers use the themed title text style; custom nodes keep their own style. |
| `subtitle` | `ReactNode` | — | Optional second line under the title. |
| `leftContent` | `ReactNode` | — | Custom left slot. When provided, it replaces the built-in back button. |
| `rightContent` | `ReactNode` | — | Custom right slot. Provide accessibility semantics for interactive content. |
| `showBack` | `boolean` | `false` | Shows the built-in back button when `leftContent` is absent. |
| `backIcon` | `ReactNode` | Built-in `LeftOutlined` icon | Replaces the icon inside the built-in back button. Text nodes and arrays are rendered safely; `leftContent` still replaces the entire left slot. |
| `backIconColor` | `string` | `theme.semantic.colorForeground` | Sets the default icon foreground color. |
| `backText` | `string` | — | Adds text next to the back icon. Its default color is `text-tsuki-foreground` and it can be styled with `classNames.backText` or `styles.backText`. |
| `backAccessibilityLabel` | `string` | `backText ?? 'Go back'` | Overrides the built-in back button accessibility label. |
| `backDisabled` | `boolean` | `false` | Disables the built-in back button and exposes its disabled accessibility state. |
| `onBack` | `PressableProps['onPress']` | — | Called when the built-in back button is pressed. |
| `border` | `boolean` | `true` | Shows a bottom hairline using the theme border color and Divider thickness. |
| `safeAreaInsetTop` | `boolean` | `false` | Adds the top inset from `react-native-safe-area-context`; without its provider the inset is zero. |
| `transparent` | `boolean` | `false` | Makes the Navbar background transparent for immersive layouts. |
| `align` | `'center' \| 'left'` | `'center'` | Centers the title independently of side content, or places it after the left slot. |
| `className` | `string` | — | NativeWind classes for the root View. |
| `classNames` | `NavbarClassNames` | — | NativeWind classes for named slots. |
| `style` | `ViewProps['style']` | — | Inline style for the root View. |
| `styles` | `NavbarStyles` | — | Inline styles for root, bar, side slots, title, subtitle, back button, icon, and divider. |

Other React Native `ViewProps` are forwarded to the root. `children` is not rendered; use the named content props instead. The root defaults to the `header` accessibility role. The built-in back button has the `button` role and uses `backText` as its label, or `Go back` when no text is supplied. A custom `leftContent` or `rightContent` is responsible for its own labels and roles.

`style` applies to the root and takes precedence over `styles.root`. For other named slots, set the corresponding property in `styles`. `classNames` overrides default slot classes; root `className` has priority over `classNames.root`.

The component uses semantic background, foreground, muted, primary, and border colors, so it follows light and dark themes from `TsukiProvider` and `ConfigProvider`. The built-in back icon and text use the semantic foreground color. `NavbarThemeTokens` can customize `height`, `horizontalPadding`, `titleFontSize`, `subtitleFontSize`, `actionFontSize`, and `iconSize` through `theme.components.Navbar`; default bar and text dimensions stay fixed under internal `typography.fontScale`, and native font scaling is capped at `1.2` for bounded chrome text.

For a compact circular icon action on the right, use `Button` with `shape="circle"`, an `icon`, and an accessibility label. `size="small"` renders 36×36; set `style={{ width: 32, height: 32 }}` to match a 32×32 design, or use `size="medium"` for 44×44.

## Examples

- [Playground Overview](../../../../packages/tsuki/src/navbar/__fixtures__/overview.tsx)
- [Basic](../../../../packages/tsuki/src/navbar/__fixtures__/examples/basic.tsx)
- [Back and actions](../../../../packages/tsuki/src/navbar/__fixtures__/examples/back-actions.tsx)
- [Alignment](../../../../packages/tsuki/src/navbar/__fixtures__/examples/alignments.tsx)
- [Immersive header](../../../../packages/tsuki/src/navbar/__fixtures__/examples/immersive.tsx)
- [Theme](../../../../packages/tsuki/src/navbar/__fixtures__/examples/theme.tsx)
