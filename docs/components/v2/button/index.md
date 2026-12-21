# Button 按钮

Button 基于 React Native Pressable，提供实心、描边、幽灵和链接外观，以及尺寸、形状、按压反馈和加载状态。它会为字符串或数字子项渲染 Tsuki Text，并通过文本上下文传递按钮文字样式。

## 引入

从 `@ftsukic/tsuki` 导入组件与类型。项目使用 `className` 时，还需配置对应版本的 Tsuki NativeWind 资源。

```tsx
import { Button, Icon } from '@ftsukic/tsuki'

;<Button icon={<Icon name="CheckOutlined" />} onPress={save}>
  保存
</Button>
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/button/__fixtures__/overview.tsx)
- [基础按钮](../../../../packages/tsuki/src/button/__fixtures__/examples/basic.tsx)
- [自定义文字](../../../../packages/tsuki/src/button/__fixtures__/examples/custom-text.tsx)
- [嵌套文字](../../../../packages/tsuki/src/button/__fixtures__/examples/nested-text.tsx)
- [文本变体继承](../../../../packages/tsuki/src/button/__fixtures__/examples/text-cascade.tsx)
- [语义类名与原生样式](../../../../packages/tsuki/src/button/__fixtures__/examples/semantic-classes.tsx)
- [视觉变体](../../../../packages/tsuki/src/button/__fixtures__/examples/variants.tsx)
- [尺寸](../../../../packages/tsuki/src/button/__fixtures__/examples/sizes.tsx)
- [形状](../../../../packages/tsuki/src/button/__fixtures__/examples/shapes.tsx)
- [按压反馈](../../../../packages/tsuki/src/button/__fixtures__/examples/press-feedback.tsx)
- [加载和禁用](../../../../packages/tsuki/src/button/__fixtures__/examples/states.tsx)
- [前置图标](../../../../packages/tsuki/src/button/__fixtures__/examples/icon.tsx)
- [主题覆盖](../../../../packages/tsuki/src/button/__fixtures__/examples/theme.tsx)

## API

`ButtonProps` 继承 React Native `PressableProps`，但由组件自行定义 `children`、`style` 和 `className`。其他 Pressable 属性（包括 `onPress`、无障碍属性和触摸选项）会传递到交互根节点。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 按钮内容。字符串和数字会包装为 Tsuki Text；其他节点按原样渲染。 |
| `icon` | `ReactNode` | — | 前置内容。仅当存在可见子项时，图标槽才添加右侧间距。 |
| `variant` | `ButtonVariant` | `'solid'` | 外观：`'solid'`、`'outlined'`、`'ghost'` 或 `'link'`。 |
| `size` | `ButtonSize` | `'medium'` | 尺寸：`'small'`、`'medium'` 或 `'large'`。 |
| `shape` | `ButtonShape` | `'default'` | 形状：`'default'`、`'round'` 或 `'circle'`。圆形按钮适合与图标搭配。 |
| `pressFeedback` | `ButtonPressFeedback` | Provider 配置；否则 `'scale'`，链接变体为 `'opacity'` | 按压反馈：缩放、透明度、覆盖层或无反馈。单个 Button 属性优先于 Provider 配置；缩放比例为 `0.98`，并遵循主题 Motion 配置。 |
| `onPress` | `PressableProps['onPress']` | — | 继承的按压回调；其他 Pressable 回调和无障碍属性也会传递。 |
| `loading` | `boolean` | `false` | 显示主题色活动指示器并阻止按压；加载指示器会替换 `icon`，但保留按钮文字，并设置无障碍 busy 状态。 |
| `loadingType` | `LoadingType` | Provider 配置；否则 `'circular'` | 加载指示器类型：`'circular'` 或 `'spinner'`。单个 Button 属性优先于 `theme.components.Button.loadingType`。 |
| `disabled` | `boolean` | `false` | 阻止按压并设置无障碍 disabled 状态。与 `loading` 同时启用时也保持禁用。 |
| `hitSlop` | `PressableProps['hitSlop']` | 链接变体默认四边各 `8` | 继承的触摸扩展区域。显式传值优先于链接变体默认值。 |
| `className` | `string` | — | 根 Pressable 的 NativeWind 类名。 |
| `classNames` | `ButtonClassNames` | — | `root`、自动渲染的 `content` 和前置 `icon` 插槽类名。 |
| `style` | `StyleProp<ViewStyle>` | — | 根 Pressable 的原生样式，在根插槽原生样式之后应用。 |
| `styles` | `ButtonStyles` | — | 根 `ViewStyle`、内容 `TextStyle`、图标容器 `ViewStyle` 的原生插槽样式。 |

`shape="circle"` 会移除水平内边距，并按尺寸设置宽度（`small` 为 `36`、`medium` 使用按钮高度、`large` 为 `48`）。`variant="link"` 配合 `shape="default"` 或 `shape="round"` 时使用紧凑高度和零水平内边距；配合 `shape="circle"` 时仍采用圆形图标按钮几何。未设置 Provider 的 Button 反馈配置时，链接变体默认使用透明度反馈，其他变体默认缩放；链接变体在未指定 `hitSlop` 时扩展触摸区域。

公开类型包括 `ButtonProps`、`ButtonVariant`、`ButtonSize`、`ButtonShape`、`ButtonPressFeedback`、`ButtonClassNames`、`ButtonStyles` 和 `ButtonThemeTokens`。`Button` 的 ref 指向 Pressable 根节点。

## 主题定制

可通过 `TsukiProvider` 或局部 `ConfigProvider` 覆盖 `theme.components.Button`，也可在 NativeWind 主题中使用相应变量。组件 token 类型为 `ButtonThemeTokens`。

| Token | 默认值 | 说明 |
| --- | --- | --- |
| `borderRadius` | `8` | `--tsuki-button-border-radius`，默认按钮圆角。 |
| `height` | `44` | `--tsuki-button-height`，中等尺寸及相关语义类使用的高度。 |
| `disabledOpacity` | `0.4` | `--tsuki-button-disabled-opacity`，禁用或加载状态的不透明度。 |
| `pressFeedback` | 未设置 | Button 默认按压反馈模式；未设置时按 Button 变体选择。该运行时配置不会序列化为 CSS 变量。 |
| `loadingType` | `'circular'` | Button 加载指示器类型，可设为 `'circular'` 或 `'spinner'`；单个 Button 的 `loadingType` 属性优先。该运行时配置不会序列化为 CSS 变量。 |
| `contentFontSizeSmall` | `14` | 小尺寸按钮文字字号。 |
| `contentFontSize` | `14` | 中尺寸及默认按钮文字字号。 |
| `contentFontSizeLarge` | `14` | 大尺寸按钮文字字号。 |

颜色使用 `semantic.colorPrimary`、`semantic.colorPrimaryForeground`、`semantic.colorForeground` 等语义 token。三个字号 token 会随全局 `typography.fontScale` 缩放；显式组件 token 覆盖保持原值。Button 的 NativeWind 类名需要宿主应用加载适用的 Tsuki NativeWind bridge。

## 无障碍

默认 `accessibilityRole` 为 `button`。只有图标而没有可读文字的按钮应提供 `accessibilityLabel`。禁用和加载状态会合并到 `accessibilityState`，并分别反映 `disabled` 与 `busy`；调用方传入的其他状态会保留。

## 边界与未支持 API

Button 的 `style` 作用于根 Pressable，`styles` 用于具名插槽。插槽原生样式在同插槽类名后生效；根 `style` 在 `styles.root` 后生效。`styles.content` 仅影响 Button 自动创建的字符串或数字 Text，不会改写调用方传入的自定义子树。显式设置根 `transform` 时，缩放反馈不会覆盖该属性。
