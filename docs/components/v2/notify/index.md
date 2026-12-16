# Notify 顶部通知

## 介绍

`Notify` 在页面顶部显示非阻塞通知，支持受控与非受控显示、自动定时关闭、四种语义类型、自定义复合内容、上滑关闭，以及 `useNotify` / `createNotifyService` 命令式 API。通知通过根 `TsukiProvider` 内置的 `OverlayHost` 挂载，不阻挡下方页面操作。

- [组件预览：Notify 的基础受控、语义类型、自定义横幅、命令式控制和主题示例。](../../../../packages/tsuki/src/notify/__fixtures__/overview.tsx)

## 引入

```tsx
import { useState } from 'react'
import { Button, Notify } from '@ftsukic/tsuki'

export function SaveNotice() {
  const [visible, setVisible] = useState(false)
  return (
    <>
      <Button onPress={() => setVisible(true)}>保存</Button>
      <Notify visible={visible} onVisibleChange={setVisible} type="success" message="已保存" />
    </>
  )
}
```

## 代码演示

- [基础受控通知：通过按钮打开，支持超时、点击和上滑关闭。](../../../../packages/tsuki/src/notify/__fixtures__/examples/basic.tsx)
- [语义类型：切换 primary、success、warning、danger。](../../../../packages/tsuki/src/notify/__fixtures__/examples/types.tsx)
- [自定义内容与 token：头像、发送人、摘要横幅以及显式颜色覆盖。](../../../../packages/tsuki/src/notify/__fixtures__/examples/custom.tsx)
- [命令式控制：使用 `useNotify` 与 `createNotifyService` 显示、更新、关闭和清理通知。](../../../../packages/tsuki/src/notify/__fixtures__/examples/imperative.tsx)

## API

### Notify

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | 自定义通知内容，优先于 `message`。支持标量/数组文本与任意复合节点。 |
| `message` | `ReactNode` | — | 未传入 `children` 时使用的通知内容。 |
| `type` | `'primary' \| 'success' \| 'warning' \| 'danger'` | `'primary'` | 语义类型，映射到对应主题语义色作为背景。 |
| `color` | `ColorValue` | `semantic.colorPrimaryForeground` | 文本前景色覆盖。 |
| `backgroundColor` | `ColorValue` | 当前 `type` 的语义色 | 通知条背景色覆盖。 |
| `visible` | `boolean` | — | 受控显示状态。传入后，计时、点击、上滑关闭通过 `onVisibleChange` 报告，组件不会自行更新该值。 |
| `defaultVisible` | `boolean` | `false` | 非受控模式的初始显示状态。 |
| `onVisibleChange` | `(visible: boolean) => void` | — | 请求隐藏时调用 `false`。 |
| `afterOpen` / `afterClose` | `() => void` | — | 进入或退出过渡完成后的回调。 |
| `duration` | `number` | 主题值 `3000` ms | 自动关闭时长。`<= 0` 或非有限值时停用自动关闭；每次显示或内容更新后重新计时。 |
| `safeAreaInsetTop` | `boolean` | `true` | 读取 `SafeAreaInsetsContext.top` 并叠加到顶部内边距；无 Provider 时回退 `0`。 |
| `swipeToClose` | `boolean` | `true` | 启用上滑关闭手势：向上超过 `-24px` 或上滑速度达标时请求关闭，未达标回弹，向下拖拽带阻力钳制。 |
| `onPress` | `() => void` | — | 点击通知条时调用；提供后默认无障碍角色为 `button`。 |
| `closeOnPress` | `boolean` | `false` | 点击通知条后同时请求关闭。 |
| `className` / `classNames` | `string` / `NotifyClassNames` | — | 根节点和语义插槽的 NativeWind 类名。 |
| `style` / `styles` | `StyleProp<ViewStyle>` / `NotifyStyles` | — | 根节点样式或语义插槽样式。 |
| 其他属性 | React Native `ViewProps` | — | 透传到通知条根节点，包括 `ref`、`testID`、无障碍属性和布局事件。 |

`NotifySlot` 为 `root`、`content`、`text`。`className` / `classNames.root` 作用于通知条根节点，`style` 仅作用于根节点；优先级为：默认主题样式 < `classNames.<slot>` / `className` < `styles.<slot>` < `style`（仅 root）。`content` 是内容容器 View 插槽，`text` 是自动包裹标量/数组文本的文本插槽。

通知使用 `OverlayPortal` 以非模态模式挂载，外层容器 `pointerEvents="box-none"`，只有顶部通知条响应触摸。默认使用 `accessibilityRole="alert"` 与 `accessibilityLiveRegion="polite"`；存在 `onPress` 或 `closeOnPress` 时默认角色为 `button`，也可通过 `accessibilityRole` 显式覆盖。上滑与回弹动效接入 `useMotionConfig`，Reduced Motion 生效时降级过渡动画。

## 命令式 API

`useNotify()` 返回绑定到最近 Tsuki Root 的 `NotifyController`：

```tsx
import { Button, useNotify } from '@ftsukic/tsuki'

function SyncButton() {
  const notify = useNotify()
  return (
    <Button
      onPress={() => {
        const handle = notify.show({ type: 'primary', message: '正在同步…', duration: 0 })
        handle.update({ type: 'success', message: '同步完成', duration: 2500 })
      }}
    >
      同步
    </Button>
  )
}
```

控制器方法：`show(options)`、`primary(options)`、`success(options)`、`warning(options)`、`danger(options)` 和 `clear()`。`show` 及类型快捷方法返回 `NotifyHandle`，包含 `update(partialOptions)` 与 `close()`；同一控制器同时只保留一条通知，新调用或更新会替换/重置当前通知并重新计时。

组件树外调用使用 `createNotifyService()` 创建服务，并在所属 Root 中挂载 `NotifyServiceBridge`：

```tsx
import { NotifyServiceBridge, TsukiProvider, createNotifyService } from '@ftsukic/tsuki'

const notifyService = createNotifyService()

export function AppRoot() {
  return (
    <TsukiProvider>
      <NotifyServiceBridge service={notifyService} />
      <AppContent />
    </TsukiProvider>
  )
}
```

未绑定 Bridge 后调用服务会抛出错误。`useNotify` 与 `NotifyServiceBridge` 都使用当前根 `TsukiProvider` 的 `OverlayRegistry` 与主题作用域，Playground 无需额外注册 `OverlayHost`。

## 主题 Token

`NotifyThemeTokens` 可通过 `ConfigProvider` 或 `TsukiProvider` 的 `theme.components.Notify` 覆盖。Light / Dark 默认值相同：

| Token               | 默认值 | 说明                                     |
| ------------------- | ------ | ---------------------------------------- |
| `paddingHorizontal` | `16`   | 通知条水平内边距                         |
| `paddingVertical`   | `10`   | 通知条垂直内边距（顶部安全区叠加到上方） |
| `fontSize`          | `14`   | 文本字号，随 `typography.fontScale` 缩放 |
| `lineHeight`        | `20`   | 文本行高，随 `typography.fontScale` 缩放 |
| `duration`          | `3000` | 默认自动关闭时长（毫秒）                 |
| `animationDuration` | `220`  | 进入/退出过渡时长（毫秒）                |

语义类型背景默认映射：`primary` → `colorPrimary`、`success` → `colorSuccess`、`warning` → `colorWarning`、`danger` → `colorDanger`；文本默认使用 `colorPrimaryForeground`。

```tsx
import { ConfigProvider, Notify } from '@ftsukic/tsuki'

;<ConfigProvider
  theme={{
    components: {
      Notify: { paddingHorizontal: 20, paddingVertical: 12, duration: 4000 },
    },
  }}
>
  <Notify defaultVisible message="本地主题覆盖" />
</ConfigProvider>
```

## 边界与未支持 API

- 不提供多条通知队列或并行布局；同一控制器的新调用会替换当前通知。
- 不提供 `overlay` 遮罩或背景点击拦截；通知条本身非模态，不阻拦页面操作。
- 不提供 Web 专用 `teleport`、DOM 标签或 HTML 字符串 API；自定义内容使用 `ReactNode`。
- 图标与关闭按钮不在 Notify 插槽内；需要关闭操作时可在自定义内容或页面侧控制 `visible` 或使用 `handle.close()`。
