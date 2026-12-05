# Card 卡片

Card 基于 Surface 组织内容。可直接放置子节点，也可组合可选的 `Card.Header`、`Card.Body` 和 `Card.Footer` 分区；各分区按传入顺序排列。

## 引入

```tsx
import { Button, Card, Text } from '@ftsukic/tsuki'
import type {
  CardBodyProps,
  CardClassNames,
  CardFooterProps,
  CardHeaderProps,
  CardProps,
  CardStyles,
} from '@ftsukic/tsuki'

;<Card bordered>
  <Card.Header>
    <Text>账户信息</Text>
  </Card.Header>
  <Card.Body>
    <Text>管理个人资料和隐私设置。</Text>
  </Card.Body>
  <Card.Footer>
    <Button>保存</Button>
  </Card.Footer>
</Card>
```

`Card`、`CardProps`、`CardClassNames`、`CardStyles`、`CardHeaderProps`、`CardBodyProps` 和 `CardFooterProps` 都从包入口导出。复合子组件以静态成员形式附加在 `Card` 上。

## 代码演示

- [全部示例](../../../../packages/tsuki/src/card/__fixtures__/overview.tsx)
- [基础卡片](../../../../packages/tsuki/src/card/__fixtures__/examples/basic.tsx)
- [分区组合](../../../../packages/tsuki/src/card/__fixtures__/examples/sections.tsx)
- [标题区](../../../../packages/tsuki/src/card/__fixtures__/examples/header.tsx)
- [页脚操作](../../../../packages/tsuki/src/card/__fixtures__/examples/footer.tsx)
- [嵌套组合](../../../../packages/tsuki/src/card/__fixtures__/examples/composition.tsx)
- [NativeWind 类名](../../../../packages/tsuki/src/card/__fixtures__/examples/custom-class.tsx)
- [主题覆盖](../../../../packages/tsuki/src/card/__fixtures__/examples/theme.tsx)

## API

`CardProps` 扩展 `SurfaceProps`，因此根节点接受 Surface 的视觉属性和 React Native `ViewProps`，并增加 `classNames` 与 `styles` 语义槽位。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 根内容；也可传入 `Card.Header`、`Card.Body` 或 `Card.Footer`。 |
| `background` | `ColorValue` | `semantic.colorSurface` | Surface 根容器背景。 |
| `radius` | `number` | `components.Card.borderRadius`（`12`） | 卡片圆角，单位为 dp。 |
| `padding` | `number` | `components.Card.padding`（`16`） | 根内容内边距。与分区自身的内边距叠加。 |
| `gap` | `number` | `components.Card.gap`（`0`） | 根容器直接子节点之间的间距。 |
| `bordered` | `boolean` | `false` | 显示主题边框。 |
| `borderColor` | `ColorValue` | `semantic.colorBorder` | `bordered` 启用时使用的颜色。 |
| `borderWidth` | `number` | `components.Surface.borderWidth` | `bordered` 启用时使用的宽度。 |
| `inset` | `boolean` | `false` | 添加主题水平外边距。 |
| `overflow` | `ViewStyle['overflow']` | `'hidden'` | 控制卡片内容溢出。 |
| `className` | `string` | — | 根 Surface 的 NativeWind 类名。 |
| `classNames` | `CardClassNames` | — | `root`、`header`、`body`、`footer` 槽位的 NativeWind 类名。 |
| `styles` | `CardStyles` | — | 对应槽位的原生样式。 |
| `style` | `ViewProps['style']` | — | 根 Surface 的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 传递给根 Surface。 |

### Card.Header

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 标题区内容。 |
| `padding` | `number` | `components.Card.headerPadding`（`16`） | 标题区四边内边距。 |
| `className` | `string` | — | 标题区 View 的 NativeWind 类名。 |
| `style` | `ViewProps['style']` | — | 标题区 View 的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 传递给标题区 View。 |

### Card.Body

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 正文区内容。 |
| `padding` | `number` | `components.Card.bodyPadding`（`16`） | 正文区四边内边距。 |
| `className` | `string` | — | 正文区 View 的 NativeWind 类名。 |
| `style` | `ViewProps['style']` | — | 正文区 View 的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 传递给正文区 View。 |

### Card.Footer

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 页脚区内容。 |
| `padding` | `number` | `components.Card.footerPadding`（`16`） | 页脚区四边内边距。 |
| `className` | `string` | — | 页脚区 View 的 NativeWind 类名。 |
| `style` | `ViewProps['style']` | — | 页脚区 View 的原生样式。 |
| 其他 View 属性 | `ViewProps` 中的 React Native 属性 | 依原生属性 | 传递给页脚区 View。 |

## 主题定制

通过 `TsukiProvider` 或 `ConfigProvider` 覆盖 `theme.components.Card`。卡片默认背景、边框和边框宽度沿用 Surface 的语义颜色与边框 token；尺寸和分区间距由 `CardThemeTokens` 控制。

| Token           | 默认值 | 说明                                           |
| --------------- | ------ | ---------------------------------------------- |
| `borderRadius`  | `12`   | `--tsuki-card-border-radius`，根圆角。         |
| `padding`       | `16`   | `--tsuki-card-padding`，根内边距。             |
| `headerPadding` | `16`   | `--tsuki-card-header-padding`，Header 内边距。 |
| `bodyPadding`   | `16`   | `--tsuki-card-body-padding`，Body 内边距。     |
| `footerPadding` | `16`   | `--tsuki-card-footer-padding`，Footer 内边距。 |
| `gap`           | `0`    | `--tsuki-card-gap`，根节点直接子项间距。       |

## 无障碍

Card 和各分区都是 View 容器，不会自动添加标题、区域或交互语义。请使用 Text 标记标题，并由 Button 等控件承载操作；为交互内容保留清晰的标签和状态。

## 边界与未支持 API

复合组件 `Header`、`Body` 和 `Footer` 作为静态成员附加在 `Card` 上（例如 `Card.Header`），并非独立的包入口组件。根 Card 使用 Surface；其数字样式 props（如 `radius`、`padding`、`gap`）进入内联样式，覆盖冲突类名。分区的数字 `padding` 也进入内联样式；各自的 `style` 最后应用并覆盖 `padding`。样式优先级为默认主题样式、`classNames` / `className`、`styles`、根 `style`；分区自身的 `style` 最后应用。
