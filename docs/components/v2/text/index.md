# Text 文本

Text 包装 React Native Text，提供语义默认颜色、排版变体和可继承的类名上下文。子 Text 可继续嵌套，便于在同一文本流中调整局部样式。

## 引入

```tsx
import { Text, TextClassContext } from '@ftsukic/tsuki'
import type { TextProps, TextVariant } from '@ftsukic/tsuki'

;<Text variant="title">账户设置</Text>
```

## 代码演示

- [全部示例](../../../../packages/tsuki/src/text/__fixtures__/overview.tsx)
- [基础文本](../../../../packages/tsuki/src/text/__fixtures__/examples/basic.tsx)
- [文本变体](../../../../packages/tsuki/src/text/__fixtures__/examples/variants.tsx)
- [嵌套文本](../../../../packages/tsuki/src/text/__fixtures__/examples/nested.tsx)
- [上下文继承](../../../../packages/tsuki/src/text/__fixtures__/examples/cascade.tsx)
- [类名覆盖](../../../../packages/tsuki/src/text/__fixtures__/examples/override.tsx)
- [多层嵌套](../../../../packages/tsuki/src/text/__fixtures__/examples/deep-nested.tsx)
- [局部主题](../../../../packages/tsuki/src/text/__fixtures__/examples/theme.tsx)
- [深色主题](../../../../packages/tsuki/src/text/__fixtures__/examples/dark-mode.tsx)

## API

`TextProps` 继承 React Native Text 属性，并增加 `variant` 与 `className`。其他原生属性和 ref 会传递给 React Native Text。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 文本或嵌套 React Native Text 内容。 |
| `variant` | `TextVariant` | `'body'` | 排版变体。省略时使用默认正文变体。 |
| `className` | `string` | — | 当前 Text 的 NativeWind 类名，并作为后代 Text 的上下文类名。 |
| `style` | `TextProps['style']` | — | 继承的根文字原生样式。 |
| `numberOfLines` | `number` | — | 继承的最大显示行数；省略时不限制。 |
| 其他 Text 属性 | `TextProps` 中的 React Native 属性 | 依原生属性 | 例如 `selectable`、`ellipsizeMode`、`onPress` 和无障碍属性。 |

`TextVariant` 与排版类的对应关系如下：

| `TextVariant` | 排版类                              | 说明               |
| ------------- | ----------------------------------- | ------------------ |
| `'body'`      | `text-tsuki-text-body-font-size`    | 正文，默认值。     |
| `'body-sm'`   | `text-tsuki-text-body-sm-font-size` | 较小正文。         |
| `'label'`     | `text-tsuki-text-label-font-size`   | 中等字重的标签。   |
| `'caption'`   | `text-tsuki-text-caption-font-size` | 次要说明文字。     |
| `'title'`     | `text-tsuki-text-title-font-size`   | 分区标题。         |
| `'heading'`   | `text-tsuki-text-heading-font-size` | 页面或内容大标题。 |

Text 会将合并后的类名提供给后代。省略 `variant` 时，类名按 `cn(TEXT_BASE_CLASS, textVariants({ variant: 'body' }), parentClassName, className)` 合并，因此父级 `TextClassContext` 可覆盖默认 `'body'` 类。显式传入 `variant` 时，顺序为 `cn(TEXT_BASE_CLASS, parentClassName, textVariants({ variant }), className)`，显式变体会覆盖上下文中冲突的类。当前 `className` 最后合并。

公开类型和上下文为 `TextProps`、`TextVariant` 与 `TextClassContext`。Text 的 ref 转发给 React Native Text。

## 主题定制

默认文字颜色来自 `semantic.colorForeground`，`caption` 使用 `semantic.colorMuted`。`TextThemeTokens` 的默认字号为 `body: 16`、`bodySm: 14`、`label: 14`、`caption: 12`、`title: 20`、`heading: 24`；可通过 `components.Text` 定制，全局 `typography.fontScale` 会按倍率缩放它们。解析后的平台字体族会作用于 Text，显式传入的 `style.fontFamily` 优先。可通过 `TsukiProvider` 或 `ConfigProvider` 修改语义 token，也可使用 `text-tsuki-primary` 等语义 NativeWind 类。

## 无障碍

Text 传递 React Native Text 的无障碍、选择、行数和按压属性。纯文本内容使用自身语义；如果由 Text 承载交互，请提供合适的 `accessibilityRole` 和标签。

## 边界与未支持 API

Text 不转换 HTML 或 Markdown，也不新增独立的字体文件管理 API。复杂富文本由调用方组合嵌套 Text 与原生属性完成。使用 `className` 需要宿主应用配置对应版本的 Tsuki NativeWind bridge。
