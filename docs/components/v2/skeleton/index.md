# Skeleton 骨架屏

## 介绍

`Skeleton` 在内容加载时显示头像、标题与段落占位块，支持圆角胶囊、自定义宽高、呼吸动画和加载完成后切换真实内容。占位块颜色读取当前主题的 `colorFill`，浅色与深色模式自动适配。

- [组件预览：Skeleton 的基础段落、头像标题、加载切换和主题定制示例。](../../../../packages/tsuki/src/skeleton/__fixtures__/overview.tsx)

## 引入

```tsx
import { Skeleton } from '@ftsukic/tsuki'

export function LoadingCard() {
  return (
    <Skeleton loading avatar title row={3}>
      真实内容
    </Skeleton>
  )
}
```

## 代码演示

- [基础段落占位：标题栏与默认段落行，最后一行自动缩短。](../../../../packages/tsuki/src/skeleton/__fixtures__/examples/basic.tsx)
- [头像、标题与胶囊行：对比圆角头像与方形头像、全圆角标题/段落。](../../../../packages/tsuki/src/skeleton/__fixtures__/examples/avatar.tsx)
- [加载态切换：在骨架占位与真实安全渲染内容之间切换。](../../../../packages/tsuki/src/skeleton/__fixtures__/examples/toggle.tsx)
- [局部主题与语义槽位：覆盖 Skeleton token、容器样式与头像圆角。](../../../../packages/tsuki/src/skeleton/__fixtures__/examples/custom.tsx)

## API

### Skeleton

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | 为 `true` 时渲染骨架占位；为 `false` 时通过 `renderTextContent` 安全渲染 `children`。 |
| `avatar` | `boolean` | `false` | 是否显示头像占位块。 |
| `avatarSize` | `number` | 主题值 `40` | 头像边长；无效或非正数回退到主题值。 |
| `avatarShape` | `'round' \| 'square'` | `'round'` | 圆形或圆角方形头像。 |
| `title` | `boolean` | `false` | 是否显示标题占位条。 |
| `titleWidth` | `DimensionValue` | `'40%'` | 标题占位宽度。 |
| `row` | `number` | `3` | 段落行数；非有限值或负值按 `0` 处理，向上限钳制为 `32`。 |
| `rowWidth` | `DimensionValue \| readonly DimensionValue[]` | 最后一行为 `'60%'`，其余为 `'100%'` | 单值应用到全部行，数组按下标取值，缺失项使用默认宽度。 |
| `round` | `boolean` | `false` | 为 `true` 时段落行与标题使用全圆角胶囊。 |
| `animate` | `boolean` | `true` | 启用 `1 -> 0.45 -> 1` 的 Reanimated 透明度呼吸动画；受 `useMotionConfig` 控制，Reduced Motion / 全局 Motion 关闭 / `animate={false}` 时静止保持 `opacity: 1`。 |
| `children` | `ReactNode` | — | `loading={false}` 时显示的真实内容；标量/数组文本会安全包裹在 Tsuki `Text` 中。 |
| `className` / `classNames` | `string` / `SkeletonClassNames` | — | 根节点与 `root`、`avatar`、`content`、`title`、`paragraph`、`row` 插槽的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `SkeletonStyles` | — | 根节点样式或命名插槽样式。 |
| 其他属性 | React Native `ViewProps` | — | 透传到根节点（含 `ref`、`testID`、无障碍与布局属性）。 |

`loading={true}` 时根节点默认 `accessible`、`accessibilityRole="progressbar"` 与 `accessibilityState={{ busy: true }}`，占位子块全部标记 `accessible={false}`；`loading={false}` 时不会默认添加 loading 语义。样式优先级为：默认主题样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅 root）。动画 SharedValue 仅由 Reanimated animated style 消费，不进入 `cn` / `tailwind-merge`。

## 主题 Token

`SkeletonThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Skeleton` 覆盖。Light / Dark 默认值相同：

| Token               | 默认值 | 说明                                    |
| ------------------- | ------ | --------------------------------------- |
| `avatarSize`        | `40`   | 默认头像边长                            |
| `rowHeight`         | `16`   | 段落行高度                              |
| `rowGap`            | `12`   | 行间距、标题与段落间距、头像右侧间距    |
| `titleHeight`       | `18`   | 标题高度                                |
| `borderRadius`      | `4`    | 头像（方形）与默认占位块圆角            |
| `animationDuration` | `1200` | 单次呼吸循环时长（毫秒），序列化为 `ms` |

```tsx
import { ConfigProvider, Skeleton } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      Skeleton: { avatarSize: 56, rowHeight: 18, rowGap: 10, borderRadius: 8 },
    },
  }}
>
  <Skeleton avatar title row={3} />
</ConfigProvider>
```
