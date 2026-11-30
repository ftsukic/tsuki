# Toast v2

`Toast` presents a brief, non-modal message through the current Tsuki Root's Overlay Registry. It supports text, loading, success, and failure states, three screen positions, optional masks, controlled visibility, and imperative APIs.

## Declarative API

```tsx
import { Toast } from '@ftsukic/tsuki'

;<Toast visible={visible} onVisibleChange={setVisible} message="Saved" type="success" />
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `visible` | `boolean` | — | Controlled visibility. When provided, Toast requests changes with `onVisibleChange` and does not change the value itself. |
| `defaultVisible` | `boolean` | `false` | Initial visibility for uncontrolled use. |
| `onVisibleChange` | `(visible: boolean) => void` | — | Reports requests from timeout, mask, content press, or Android Back. |
| `afterOpen`, `afterClose` | `() => void` | — | Run after the enter or exit transition finishes. |
| `type` | `'text' \| 'loading' \| 'success' \| 'fail'` | `'text'` | Selects the message, spinner, success mark, or failure mark. |
| `position` | `'top' \| 'middle' \| 'bottom'` | `'middle'` | Places the Toast inside the current Root. |
| `message` | `ReactNode` | — | Message content. String and number messages use Tsuki `Text`; custom nodes can contain their own content. |
| `icon` | `ReactNode` | type icon | Replaces the default status or loading icon. |
| `loadingType` | `LoadingType` | `'circular'` | Selects the `Loading` indicator used by the loading type. |
| `duration` | `number` | theme `duration` (text/status), `0` (loading) | Auto-close delay in milliseconds. A non-positive or non-finite duration disables the timer. |
| `overlay` | `boolean` | `false` | Shows a dimmed mask. |
| `forbidClick` | `boolean` | `false` | Adds a transparent mask that intercepts touches behind the Toast. When `closeOnBack` is omitted, Back dismisses this blocking Toast. |
| `closeOnPressOverlay` | `boolean` | `false` | Requests close when the mask is pressed. |
| `closeOnPress` | `boolean` | `false` | Makes the Toast content pressable and requests close on press. |
| `closeOnBack` | `boolean` | `forbidClick` | Controls Android Back behavior. When false, Back passes through to the next overlay or app. |
| `className`, `classNames`, `style`, `styles` | — | — | Utility classes and native styles for the container and the `root`, `mask`, `container`, `icon`, and `message` slots. |

Toast inherits React Native `ViewProps`. It is non-modal for accessibility and exposes its message as an `alert`, or as a busy `progressbar` for loading. An `overlay` by itself is visual; use `forbidClick` when background touches must be blocked. A controlled Toast stays visible until its owner updates `visible` after a close request.

## Imperative API

`useToast()` binds to the nearest Tsuki Root and local `ConfigProvider` theme:

```tsx
import { useToast } from '@ftsukic/tsuki'

function SaveButton() {
  const toast = useToast()
  return <Button onPress={() => toast.success({ message: 'Saved' })}>Save</Button>
}
```

For module-level callers, create a service and mount its bridge inside the matching `TsukiProvider`:

```tsx
import { createToastService, ToastServiceBridge, TsukiProvider } from '@ftsukic/tsuki'

export const toastService = createToastService()

function AppRoot() {
  return (
    <TsukiProvider scheme="light">
      <ToastServiceBridge service={toastService} />
      <App />
    </TsukiProvider>
  )
}

const handle = toastService.loading({ message: 'Saving…' })
handle.update({ type: 'success', message: 'Saved', duration: 1800 })
handle.close()
```

Both APIs provide `show`, `loading`, `success`, `fail`, and `clear`. Each controller displays one Toast at a time; a new call replaces the controller's previous Toast. `show` and the status helpers return a handle with `update(partialOptions)` and `close()`. A `ToastService` call requires a mounted bridge and throws if it is unbound.

## Theme and styling

`ToastThemeTokens` is available under `components.Toast`:

```tsx
<ConfigProvider
  theme={{
    components: {
      Toast: {
        backgroundColor: '#111827',
        textColor: '#f9fafb',
        borderRadius: 12,
        animationDuration: 180,
        duration: 2000,
      },
    },
  }}
>
  <Toast />
</ConfigProvider>
```

NativeWind v4 and v5 expose `bg-tsuki-toast-background`, `text-tsuki-toast-text`, `rounded-tsuki-toast`, and `duration-tsuki-toast`. Toast uses semantic classes backed by the merged `--tsuki-*` theme variables; `className`/`classNames` and `style`/`styles` override the defaults.

## Examples

- [Playground Overview](../../../../packages/tsuki/src/toast/__fixtures__/overview.tsx)
- [Basic message](../../../../packages/tsuki/src/toast/__fixtures__/examples/basic.tsx)
- [Types](../../../../packages/tsuki/src/toast/__fixtures__/examples/types.tsx)
- [Positions](../../../../packages/tsuki/src/toast/__fixtures__/examples/positions.tsx)
- [Mask and click behavior](../../../../packages/tsuki/src/toast/__fixtures__/examples/interaction.tsx)
- [Imperative APIs](../../../../packages/tsuki/src/toast/__fixtures__/examples/imperative.tsx)
