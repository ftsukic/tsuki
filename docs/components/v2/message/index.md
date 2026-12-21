# Message 消息提示

`Message` 在安全区下方显示一条短暂的顶部消息。支持 info、success、warning、error 和 loading 类型，可受控显示，也可通过 `createMessageService()` 命令式调用。

- [类型预览：切换五种状态并查看顶部提示。](../../../../packages/tsuki/src/message/__fixtures__/examples/basic.tsx)

```tsx
import { Message } from '@ftsukic/tsuki'

;<Message visible={visible} type="success" message="已保存" onVisibleChange={setVisible} />
```

`Message` 的 `type` 为 `'info' | 'success' | 'warning' | 'error' | 'loading'`，默认 `'info'`。`message` 接受 `ReactNode`；`icon` 可覆盖默认图标。`duration` 以毫秒计，默认为 3000，`0` 表示保持显示，loading 默认保持显示。`topOffset` 是安全区顶部之后的额外偏移，默认 52。`loadingSize` 和 `loadingType` 配置 loading 指示器。组件继承 React Native `ViewProps`，但管理 `style`、`className` 和 children；`style` 映射 root，`styles` 提供 `root`、`container`、`icon` 和 `message` 槽位。消息使用 `alert` / polite live region 语义，loading 使用 progressbar 和 busy 状态；`allowFontScaling` 支持单条消息覆盖 theme typography 设置。

## 命令式 API

在 `TsukiProvider` 内挂载 `MessageServiceBridge` 后调用服务；服务关闭动画完成后卸载消息。重复调用会关闭上一条消息。句柄提供 `update(patch)` 与 `close()`，`clear()` 关闭当前消息。

```tsx
const service = createMessageService()

<TsukiProvider>
  <MessageServiceBridge service={service} />
  <Button onPress={() => service.success({ message: '已保存' })}>保存</Button>
</TsukiProvider>

service.show({ message: '处理中', duration: 0 })
service.info({ message: '提示' })
service.success({ message: '完成' })
service.warning({ message: '注意' })
service.error({ message: '失败' })
service.loading({ message: '正在加载' })
service.clear()
```

## 主题

`theme.components.Message` 支持分别配置 `infoBackgroundColor` / `infoColor`、`successBackgroundColor` / `successColor`、`warningBackgroundColor` / `warningColor`、`errorBackgroundColor` / `errorColor`、`loadingBackgroundColor` / `loadingColor`，以及 `borderRadius`、`fontSize`、`topOffset`、`duration`、`animationDuration` 和 `loadingSize`。默认 light 配色中 info/success 使用蓝色，warning 使用橙色，error 使用红色；dark scheme 使用对应的深色底和高对比强调色。
