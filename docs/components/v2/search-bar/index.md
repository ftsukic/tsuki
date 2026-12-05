# SearchBar

## Overview

SearchBar is a native text search control with a search icon, optional clear and cancel actions, and a read-only mode for navigation entry points.

- [Preview: basic, controlled, read-only, shape, and slot examples.](../../../../packages/tsuki/src/search-bar/__fixtures__/overview.tsx)

## Import

    import { SearchBar } from '@ftsukic/tsuki'

## Examples

- [Basic search: default search icon, clear button, and cancel action.](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/basic.tsx)
- [Controlled search: application-owned value and submit handling.](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/controlled.tsx)
- [Read-only search entry: disable keyboard input and respond to a press.](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/read-only.tsx)
- [Shape and custom slots: square and round shapes with custom prefix and suffix content.](../../../../packages/tsuki/src/search-bar/__fixtures__/examples/shape-and-slots.tsx)

## API

### SearchBar

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| value | string | — | Controlled query text. When provided, the owner updates it from onChange. |
| defaultValue | string | empty string | Initial text for uncontrolled use. |
| onChange | (value: string) => void | — | Called with each text change. |
| placeholder | string | — | Placeholder forwarded to TextInput. |
| shape | SearchBarShape | square | square uses the Input theme radius; round uses half the input height. |
| clearable | boolean | true | Show a clear button when the query is non-empty. Clearing calls onChange with an empty string, forwards onChangeText with an empty string, then calls onClear. |
| onClear | () => void | — | Called after the clear action updates the uncontrolled value and sends change callbacks. |
| showCancel | boolean | false | Render the cancel action. |
| cancelText | string | 取消 | Cancel button label. |
| onCancel | () => void | — | Called when the cancel action is pressed. |
| onSubmit | (value: string) => void | — | Called with the latest query when the keyboard submits. |
| onSubmitEditing | TextInputProps callback | — | Preserved and called after onSubmit. The default returnKeyType is search. |
| readOnly | boolean | false | Prevent editing and keyboard input. When onPress is provided, the query content acts as a button. |
| onPress | Pressable callback | — | Handles presses on the read-only query content. |
| prefix | ReactNode or false | Search icon | Custom leading content. Pass null or false to hide the default icon. |
| suffix | ReactNode or false | — | Custom trailing content. |
| disabled | boolean | false | Disables editing, clear and cancel actions, and read-only presses; announces the disabled accessibility state. |
| ref | SearchBarRef | — | Exposes focus(), blur(), and clear(). |

SearchBar inherits React Native TextInput props such as keyboardType, autoFocus, selection, onFocus, onBlur, and accessibilityLabel. Its value, defaultValue, onChange, style, and className have SearchBar-specific meanings; onChangeText remains available and receives the native text string.

The TextInput has accessibilityRole="search" by default and preserves the supplied TextInput accessibility props. A read-only field exposes one accessible press target and uses the supplied label and hint; its default role is button when onPress is set. The clear and cancel actions use button roles, and the clear button has the label 清除输入.

## Styles and theme

style applies to the outer row and takes precedence over styles.root. styles provides semantic slots for root, container, content, prefix, input, suffix, clear, cancel, and cancelText. className styles the outer row; classNames accepts those same slot names.

SearchBar uses the existing Input theme values for field height, square radius, and disabled opacity. Its background, text, muted icon, and cancel colors use semantic theme colors, so ConfigProvider and TsukiProvider light and dark themes apply without a separate SearchBar token.

    import { ConfigProvider, SearchBar } from '@ftsukic/tsuki'

    <ConfigProvider theme={{ components: { Input: { height: 48, borderRadius: 6 } } }}>
      <SearchBar shape="round" placeholder="Search" />
    </ConfigProvider>
