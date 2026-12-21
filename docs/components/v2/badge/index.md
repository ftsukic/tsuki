# Badge

`Badge` 显示通知数量、短文案或提示红点，可包裹任意 `children` 并定位在右上角，也可独立展示。

```tsx
import { Badge, Text } from '@ftsukic/tsuki'

;<Badge count={8}>
  <Text>消息</Text>
</Badge>
```

Canonical examples：

- [Dot and count](../../../../packages/tsuki/src/badge/__fixtures__/examples/basic.tsx)
- [Count and custom text](../../../../packages/tsuki/src/badge/__fixtures__/examples/content.tsx)
- [Appearance and standalone badge](../../../../packages/tsuki/src/badge/__fixtures__/examples/appearance.tsx)
- [Theme colors](../../../../packages/tsuki/src/badge/__fixtures__/examples/theme.tsx)
- [Overview](../../../../packages/tsuki/src/badge/__fixtures__/overview.tsx)

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Optional anchor content. When present, the badge is positioned at the top right of the wrapper. |
| `dot` | `boolean` | `false` | Show a notification dot. This takes precedence over `count` and `text`. |
| `count` | `number` | — | Show a numeric count. Finite values above `maxCount` are capped with a `+` suffix. |
| `text` | `ReactNode` | — | Show custom content instead of `count`. |
| `maxCount` | `number` | `99` | Maximum displayed count. Invalid or negative values use `99`. |
| `showZero` | `boolean` | `false` | Show `count={0}`. When hidden, a wrapped child remains visible; a standalone empty Badge renders nothing. |
| `color` | `ColorValue` | theme danger color | Override the badge background color. |
| `bordered` | `boolean` | `false` | Add a surface-colored outline around the indicator. |
| `offset` | `readonly [number, number]` | `[0, 0]` | Shift the anchored indicator in `[x, y]` points. |
| `className` | `string` | — | Root wrapper class. It takes precedence over `classNames.root`. |
| `classNames` | `BadgeClassNames` | — | Semantic classes for `root`, `indicator`, and `content`. |
| `style` | `StyleProp<ViewStyle>` | — | Root wrapper style, applied after `styles.root`. |
| `styles` | `BadgeStyles` | — | Native styles for `root`, `indicator`, and generated text `content`. |
| Other props | React Native `ViewProps` | — | Forwarded to the root wrapper, including `testID` and accessibility props. |

Badge content uses the theme semantic danger background and primary foreground; its outline uses the surface color. These semantic values follow `TsukiProvider` and `ConfigProvider` light/dark theme scopes. A custom `color` affects only that Badge instance. `BadgeThemeTokens.fontSize` defaults to `10` and stays fixed under the global internal typography scale. System font scaling is capped at `1.2` to keep the capsule bounded.

The indicator is non-interactive and announces numeric or string content as text. Dot mode announces “Notification”. A caller-supplied `accessibilityLabel` is forwarded to the root and used for the indicator label. `style` targets the wrapper in both modes; use `styles.indicator` for the visible badge itself. Generated text uses `styles.content`; custom React nodes retain their own text styling and accessibility behavior.
