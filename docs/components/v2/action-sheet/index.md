# ActionSheet v2

`ActionSheet` is a rounded bottom panel composed on `Popup`. It includes an optional title and description, selectable actions, custom content, and a separate cancel row. It shares Popup's overlay, bottom slide transition, safe area handling, and Android Back routing.

## Declarative API

```tsx
import { ActionSheet } from '@ftsukic/tsuki'

;<ActionSheet
  visible={visible}
  onVisibleChange={setVisible}
  title="Share item"
  actions={[{ name: 'Copy link' }, { name: 'Send to a friend' }]}
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `visible` | `boolean` | — | Controlled visibility. When provided, close requests are reported through `onVisibleChange`. |
| `defaultVisible` | `boolean` | `false` | Initial visibility for uncontrolled use. |
| `onVisibleChange` | `(visible: boolean) => void` | — | Reports requests from action selection, Cancel, mask, and Back. |
| `afterOpen`, `afterClose` | `() => void` | — | Run after Popup's enter and exit transitions finish. |
| `title`, `description` | `ReactNode` | — | Optional header title and supporting description. |
| `actions` | `readonly ActionSheetAction[]` | `[]` | Action rows shown after the header. |
| `cancelText` | `ReactNode` | `'Cancel'` | Label for the separated cancel row. Pass `null` to hide the row. |
| `children` | `ReactNode` | — | Custom content placed after actions and before Cancel. It can be used alongside `actions`. Plain string and number children are rendered with Tsuki `Text`. |
| `closeOnSelect` | `boolean` | `true` | Requests close after an enabled action is pressed. |
| `closeOnPressOverlay` | `boolean` | `true` | Requests close when the mask is pressed. The modal mask remains present when false. |
| `closeOnBack` | `boolean` | `true` | Dismisses on Android Back when true; consumes Back while the sheet is open when false. |
| `safeAreaInsetBottom` | `boolean` | `true` | Adds the bottom safe area inside the panel. |
| `initialFocusRef`, `returnFocusRef` | `RefObject<ComponentRef<typeof View> \| null>` | — | Optional focus targets managed by Popup's modal accessibility layer. |
| `className`, `classNames`, `style`, `styles` | — | — | Utility classes and native styles for the Popup shell and the `body`, `header`, `title`, `description`, `actionList`, `action`, `actionName`, `actionDescription`, divider, custom content, `cancel`, and `cancelText` slots. |

Each `ActionSheetAction` has a required `name`, optional `description`, `color`, `disabled`, `loading`, `destructive`, and `onPress(action, index)`. Disabled and loading rows expose button disabled state; loading rows also expose busy state and render a `Loading` indicator. `destructive` uses the semantic danger color unless `color` is explicitly supplied. Action rows and Cancel use the private `PressableRuntime` background feedback.

ActionSheet inherits React Native `ViewProps`, which are applied to its inner content view. It is modal for accessibility and uses Popup's focus isolation. An action callback runs before the sheet requests close. With `closeOnSelect={false}`, the callback runs but the sheet stays open.

## Imperative API

`useActionSheet()` binds directly to the nearest Tsuki Root and local `ConfigProvider` theme:

```tsx
import { useActionSheet } from '@ftsukic/tsuki'

function ShareButton() {
  const actionSheet = useActionSheet()
  return (
    <Button
      onPress={async () => {
        const result = await actionSheet.show({
          title: 'Share item',
          actions: [{ name: 'Copy link' }, { name: 'Send to a friend' }],
        })
        if ('action' in result) {
          // result.action is the selected ActionSheetAction; result.index is its index.
        }
      }}
    >
      Share
    </Button>
  )
}
```

For module-level callers, create a service and mount its bridge inside the matching `TsukiProvider`:

```tsx
import { ActionSheetServiceBridge, createActionSheetService, TsukiProvider } from '@ftsukic/tsuki'

export const actionSheetService = createActionSheetService()

function AppRoot() {
  return (
    <TsukiProvider scheme="light">
      <ActionSheetServiceBridge service={actionSheetService} />
      <App />
    </TsukiProvider>
  )
}

const result = await actionSheetService.show({
  title: 'Move item',
  actions: [{ name: 'Archive' }, { name: 'Delete', destructive: true }],
})
```

Both APIs provide `open(options)`, `show(options)`, and `closeAll()`. `open` returns an `ActionSheetHandle` with `update(partialOptions)`, `close()`, and `result: Promise<ActionSheetResult>`. `show` returns the result promise directly. Selecting an enabled action resolves `{ action, index }`; Cancel, mask, Back, and programmatic close resolve `{ dismissed: true, reason }`, where `reason` is `'cancel'`, `'overlay'`, `'back'`, or `'programmatic'`. Replacing a request or unmounting its Root dismisses it programmatically. A service call without a mounted bridge returns a rejected promise.

## Theme and styling

`ActionSheetThemeTokens` is available under `components.ActionSheet`:

```tsx
<ConfigProvider
  theme={{
    components: {
      ActionSheet: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        itemMinHeight: 52,
        cancelGap: 8,
        animationDuration: 240,
      },
    },
  }}
>
  <ActionSheet />
</ConfigProvider>
```

NativeWind v4 and v5 expose `bg-tsuki-actionsheet-background`, `rounded-t-tsuki-actionsheet` (and `rounded-tsuki-actionsheet`), `min-h-tsuki-actionsheet-item`, `mt-tsuki-actionsheet-cancel-gap`, and `duration-tsuki-actionsheet`. Other row colors and separators use semantic foreground, muted, danger, surface, and border tokens. `className` styles the Popup container; `classNames` and `styles` provide named slots.

## Examples

- [Playground Overview](../../../../packages/tsuki/src/action-sheet/__fixtures__/overview.tsx)
- [Basic actions](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/basic.tsx)
- [Descriptions and destructive action](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/description.tsx)
- [Action states](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/states.tsx)
- [Cancel and dismissal](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/cancel.tsx)
- [Custom content](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/custom-content.tsx)
- [Imperative APIs](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/imperative.tsx)
- [Theme](../../../../packages/tsuki/src/action-sheet/__fixtures__/examples/theme.tsx)
