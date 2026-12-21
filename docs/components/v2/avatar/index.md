# Avatar 头像

## 介绍

Avatar 用于显示成员图片、图标或文本头像。AvatarGroup 可将多个 Avatar 叠放，并限制可见数量。

- [组件预览：Avatar 的尺寸、图片回退和分组示例。](../../../../packages/tsuki/src/avatar/__fixtures__/overview.tsx)

## 引入

```tsx
import { Avatar, AvatarGroup } from '@ftsukic/tsuki'
```

## 代码演示

- [尺寸和形状：比较五种预设尺寸、自定义数值尺寸、圆形和方形。](../../../../packages/tsuki/src/avatar/__fixtures__/examples/basic.tsx)
- [图片和回退内容：展示字符串 URL、React Native image source、icon、text 与 fallback。](../../../../packages/tsuki/src/avatar/__fixtures__/examples/fallbacks.tsx)
- [头像分组：展示重叠、maxCount 和自定义 renderExtra。](../../../../packages/tsuki/src/avatar/__fixtures__/examples/group.tsx)

## API

### Avatar

Avatar 继承 React Native `ViewProps`，但由组件管理 `children`、`style` 和 `className`。`src` 和 `source` 都接受 URL 字符串或 `ImageSourcePropType`；同时提供时使用 `source`。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| size | `'ultraSmall' \| 'small' \| 'medium' \| 'large' \| 'huge' \| number` | `'medium'` | 尺寸；无效或非正数会回退到 medium |
| shape | `'circle' \| 'square'` | `'circle'` | 头像形状 |
| src / source | `string \| ImageSourcePropType` | — | 图片来源；source 优先 |
| text | `string \| number` | — | 显式文本内容，优先于 children |
| children | `ReactNode` | — | 自定义内容或 text 的后备内容 |
| icon | `ReactNode` | — | 无可显示图片或图片失败时的图标回退 |
| fallback | `ReactNode` | — | 无图或图片加载失败时优先显示的自定义内容 |
| background | `ColorValue` | theme `colorSurface` | 背景颜色 |
| color | `ColorValue` | theme `colorForeground` | 文本前景色 |
| alt | `string` | — | 图片替代文本，也作为默认 accessibility label |
| bordered | `boolean` | `false` | 显示细边框 |
| renderImage | `(props: AvatarImageRenderProps) => ReactNode` | — | 自定义图片渲染器；未设置时使用 React Native `Image` |
| onError | `ImageProps['onError']` | — | 图片失败时收到原生错误事件；组件随后显示 fallback、icon、text 或 children |
| style | `StyleProp<ViewStyle>` | — | root View 样式，优先于默认样式和 `styles.root` |
| styles | `AvatarStyles` | — | `root`、`image`、`content`、`icon`、`text`、`fallback` 语义 slot 样式 |
| className | `string` | — | root 的 NativeWind 类名 |
| classNames | `AvatarClassNames` | — | `root`、`image`、`content`、`icon`、`text`、`fallback` 类名 |
| 其他 ViewProps | React Native `ViewProps` | — | 例如 `testID`、`onLayout`、`accessible`、`accessibilityRole` 和 `accessibilityLabel` |

内容顺序为：可用图片、fallback、icon、text、children。默认 root 使用 `accessibilityRole="image"` 和 `accessible={true}`；显式 `accessibilityLabel` 优先于 `alt`。

需要 `expo-image` 时，可通过 `renderImage` 注入图片组件。Avatar 会提供归一化的 `source`、`resizeMode`、图片 slot 的 `style` 和 `className`、`accessibilityLabel` 及错误回调；Tsuki 不依赖图片库。

```tsx
import { Image } from 'expo-image'

;<Avatar
  src="https://example.com/alice.png"
  alt="Alice"
  renderImage={({ source, style, className, accessibilityLabel, onError }) => (
    <Image
      source={source}
      contentFit="cover"
      style={style}
      className={className}
      accessibilityLabel={accessibilityLabel}
      onError={onError}
    />
  )}
/>
```

### AvatarGroup

AvatarGroup 继承 React Native `ViewProps`，并只组合直接传入的 `Avatar` 子项。group 的 `size` 和 `shape` 会成为子项默认值；子 Avatar 显式设置的值优先。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| children | `ReactNode` | — | 直接 Avatar 子项 |
| maxCount | `number` | — | 最大可见子项数量；小于 0 时按 0 处理 |
| size | `AvatarSize` | 首个 Avatar 的 size 或 `'medium'` | group 默认尺寸 |
| shape | `AvatarShape` | 首个 Avatar 的 shape 或 `'circle'` | group 默认形状 |
| overlap | `number` | theme `groupOverlap` | 相邻头像的重叠像素值 |
| renderExtra | `(overflowCount: number) => ReactNode` | `+N` Avatar | 自定义超出数量渲染 |
| style | `StyleProp<ViewStyle>` | — | group root 样式 |
| styles | `AvatarGroupStyles` | — | `root`、`item`、`extra`、`extraAvatar`、`extraText` 语义 slot 样式 |
| className | `string` | — | root 的 NativeWind 类名 |
| classNames | `AvatarGroupClassNames` | — | `root`、`item`、`extra` 类名 |
| 其他 ViewProps | React Native `ViewProps` | — | group root 支持的原生 View 属性 |

### 主题

通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Avatar` 覆盖头像尺寸、方形圆角和分组样式 token。头像尺寸和字母默认不随全局 `typography.fontScale` 变化；需要调整字母大小时可单独设置 `Avatar.fontScale`。字母在系统字体倍率下最多放大 `1.2` 倍。背景和前景默认跟随 semantic theme，因此支持 light / dark scheme。

```tsx
<ConfigProvider theme={{ components: { Avatar: { sizeMedium: 36, groupOverlap: 12 } } }}>
  <Avatar text="AL" />
</ConfigProvider>
```
