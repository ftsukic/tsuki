import {
  createElement,
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native'
import type {
  PressableProps,
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import { Icon } from '../icon'
import { getTextSelectionColor } from '../style/selection-color'
import { getDefaultSingleLineTextInputAdapter } from '../style/default-single-line-text-input'
import { isHarmony } from '../style/harmony/is-harmony'
import { omitUnsupportedImeTextInputProps } from '../style/ime-text-input-props'
import { semanticClassName } from '../style/semantic'
import {
  getNativeSingleLineTextInputStyle,
  getSingleLineTextInputStyle,
} from '../style/single-line-text-input'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { getSearchBarStyles } from './style'
import type { SearchBarProps, SearchBarRef } from './types'

function viewClassProps(className?: string, style?: StyleProp<ViewStyle>) {
  return { className, style }
}

function textClassProps(className: string, style?: StyleProp<TextStyle>) {
  return { className, style }
}

export const SearchBar = forwardRef<SearchBarRef, SearchBarProps>(function SearchBar(
  {
    value,
    defaultValue = '',
    onChange,
    onChangeText: nativeOnChangeText,
    onClear,
    onSubmit,
    onSubmitEditing: nativeOnSubmitEditing,
    onCancel,
    onPress,
    shape = 'square',
    clearable = true,
    clearIcon,
    showCancel = false,
    cancelText = '取消',
    readOnly = false,
    align = 'left',
    disabled = false,
    prefix,
    suffix,
    className,
    classNames,
    style,
    styles,
    testID,
    ...textInputProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const resolvedStyles = getSearchBarStyles(theme, shape, disabled)
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null)
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const currentValue = value === undefined ? uncontrolledValue : value
  const currentValueRef = useRef(currentValue)
  currentValueRef.current = currentValue

  const isEditable = !disabled && !readOnly && textInputProps.editable !== false
  const isCenteredReadOnly = readOnly && align === 'center'
  const isClearDisabled = disabled || readOnly
  const resolvedTextAlign =
    textInputProps.textAlign ?? (align === 'center' && !readOnly ? 'center' : undefined)
  const setValue = useCallback(
    (nextValue: string) => {
      currentValueRef.current = nextValue
      if (value === undefined) setUncontrolledValue(nextValue)
      onChange?.(nextValue)
      nativeOnChangeText?.(nextValue)
    },
    [nativeOnChangeText, onChange, value],
  )
  const handleClear = useCallback(() => {
    setValue('')
    onClear?.()
  }, [onClear, setValue])
  const handleClearPress = useCallback(() => {
    if (isClearDisabled) return
    handleClear()
  }, [handleClear, isClearDisabled])
  const handleChangeText = useCallback(
    (nextValue: string) => {
      if (!isEditable) return
      setValue(nextValue)
    },
    [isEditable, setValue],
  )
  const handleSubmitEditing = useCallback<NonNullable<TextInputProps['onSubmitEditing']>>(
    (event) => {
      if (!isEditable) return
      onSubmit?.(currentValueRef.current)
      nativeOnSubmitEditing?.(event)
    },
    [isEditable, nativeOnSubmitEditing, onSubmit],
  )

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        if (isEditable) inputRef.current?.focus()
      },
      blur: () => inputRef.current?.blur(),
      clear: handleClear,
    }),
    [handleClear, isEditable],
  )

  const renderedPrefix =
    prefix === undefined
      ? createElement(Icon, {
          name: 'SearchOutlined',
          size: 18,
          color: theme.semantic.colorMuted,
          accessible: false,
        })
      : prefix
  const renderedClearIcon =
    clearIcon !== undefined
      ? clearIcon
      : theme.components.SearchBar.clearIcon !== undefined
        ? theme.components.SearchBar.clearIcon
        : createElement(Icon, {
            name: 'CloseOutlined',
            size: 16,
            color: theme.semantic.colorMuted,
            accessible: false,
          })
  const rootClassName = semanticClassName(
    classNames,
    'root',
    'w-full flex-row items-center',
    className,
  )
  const containerClassName = semanticClassName(classNames, 'container', [
    'min-w-0 flex-1 flex-row items-center px-3',
    shape === 'round' ? 'rounded-full' : 'rounded-tsuki-input',
    'bg-tsuki-fill',
  ])
  const contentClassName = semanticClassName(classNames, 'content', [
    'min-w-0 flex-1 flex-row items-center',
    isCenteredReadOnly ? 'justify-center' : undefined,
  ])
  const inputClassName = semanticClassName(
    classNames,
    'input',
    'min-w-0 flex-1 h-full text-tsuki-foreground',
  )
  const readOnlyTextClassName = semanticClassName(
    classNames,
    'input',
    isCenteredReadOnly
      ? 'min-w-0 shrink text-tsuki-foreground'
      : 'min-w-0 flex-1 text-tsuki-foreground',
  )
  const prefixClassName = semanticClassName(classNames, 'prefix', 'flex-row items-center')
  const suffixClassName = semanticClassName(classNames, 'suffix', 'flex-row items-center')
  const clearClassName = semanticClassName(classNames, 'clear', 'items-center justify-center')
  const cancelClassName = semanticClassName(classNames, 'cancel', 'items-center justify-center')
  const cancelTextClassName = semanticClassName(
    classNames,
    'cancelText',
    'text-tsuki-searchbar-cancel-font-size font-medium',
  )
  const customAdapter = theme.singleLineTextInput ?? getDefaultSingleLineTextInputAdapter()
  const usesNativeSingleLineAdapter =
    customAdapter?.mode === 'native-single-line' && Platform.OS === 'ios'
  const usesReactNativeTextInput = !usesNativeSingleLineAdapter
  const {
    cursorColor,
    selectionHandleColor,
    textAlignVertical,
    includeFontPadding,
    ...safeTextInputProps
  } = textInputProps as typeof textInputProps & { includeFontPadding?: boolean }
  const inputBaseStyle = [
    {
      flex: 1,
      minWidth: 0,
      height: '100%' as const,
      ...(resolvedTextAlign ? { textAlign: resolvedTextAlign } : undefined),
    },
    resolvedStyles.input,
    styles?.input,
  ]
  const containerHeight = StyleSheet.flatten([resolvedStyles.container, styles?.container])?.height
  const inputDesignHeight =
    typeof containerHeight === 'number' && containerHeight > 0 ? containerHeight : 36
  const inputStyle = usesNativeSingleLineAdapter
    ? getNativeSingleLineTextInputStyle(
        inputBaseStyle,
        theme.components.SearchBar.fontSize,
        inputDesignHeight,
      )
    : getSingleLineTextInputStyle(
        inputBaseStyle,
        theme.components.SearchBar.fontSize,
        inputDesignHeight,
      )
  const NativeTextInput = (customAdapter?.Component ?? TextInput) as typeof TextInput
  const resolvedTextInputProps = usesNativeSingleLineAdapter
    ? omitUnsupportedImeTextInputProps(safeTextInputProps)
    : safeTextInputProps
  const input = readOnly
    ? null
    : createElement(NativeTextInput, {
        ...resolvedTextInputProps,
        allowFontScaling: textInputProps.allowFontScaling ?? theme.typography.allowFontScaling,
        ref: inputRef,
        testID,
        value: currentValue,
        editable: isEditable,
        returnKeyType: textInputProps.returnKeyType ?? 'search',
        onChangeText: handleChangeText,
        onSubmitEditing: handleSubmitEditing,
        accessibilityRole: textInputProps.accessibilityRole ?? 'search',
        ...(usesReactNativeTextInput && Platform.OS === 'android'
          ? {
              cursorColor: cursorColor ?? theme.semantic.colorPrimary,
              selectionColor:
                textInputProps.selectionColor ??
                getTextSelectionColor(theme.semantic.colorPrimary, 0.25),
              selectionHandleColor: selectionHandleColor ?? theme.semantic.colorPrimary,
            }
          : usesReactNativeTextInput && isHarmony()
            ? {
                cursorColor: cursorColor ?? theme.semantic.colorPrimary,
                selectionColor:
                  textInputProps.selectionColor ??
                  getTextSelectionColor(theme.semantic.colorPrimary, 0.25),
                ...(selectionHandleColor === undefined ? {} : { selectionHandleColor }),
              }
            : {
                selectionColor: textInputProps.selectionColor ?? theme.semantic.colorPrimary,
              }),
        accessibilityState: {
          ...textInputProps.accessibilityState,
          disabled: disabled || textInputProps.accessibilityState?.disabled || false,
        },
        accessible: textInputProps.accessible,
        ...(usesReactNativeTextInput && Platform.OS === 'android'
          ? { textAlignVertical: textAlignVertical ?? 'center' }
          : {}),
        // AndroidTextInputNativeComponent supports this prop although RN's public
        // TextInputProps type does not declare it.
        ...(usesReactNativeTextInput && Platform.OS === 'android'
          ? { includeFontPadding: includeFontPadding ?? false }
          : {}),
        placeholderTextColor: textInputProps.placeholderTextColor ?? theme.semantic.colorMuted,
        ...(resolvedTextAlign ? { textAlign: resolvedTextAlign } : undefined),
        className: usesNativeSingleLineAdapter ? undefined : inputClassName,
        style: inputStyle,
      } as TextInputProps &
        RefAttributes<ComponentRef<typeof TextInput>> & {
          className?: string
        })
  const prefixNode =
    renderedPrefix != null && renderedPrefix !== false
      ? createElement(
          View,
          {
            testID: testID === undefined ? undefined : testID + '-prefix',
            ...viewClassProps(prefixClassName, [resolvedStyles.prefix, styles?.prefix]),
          } as ViewProps,
          renderTextContent(renderedPrefix),
        )
      : null
  const suffixNode =
    suffix != null && suffix !== false
      ? createElement(
          View,
          {
            testID: testID === undefined ? undefined : testID + '-suffix',
            ...viewClassProps(suffixClassName, [resolvedStyles.suffix, styles?.suffix]),
          } as ViewProps,
          renderTextContent(suffix),
        )
      : null
  const hasValue = currentValue.length > 0
  const readOnlyDisplay = hasValue ? currentValue : (textInputProps.placeholder ?? '')
  const readOnlyText = renderTextContent(readOnlyDisplay, {
    allowFontScaling: textInputProps.allowFontScaling ?? theme.typography.allowFontScaling,
    testID: testID === undefined ? undefined : isCenteredReadOnly ? testID + '-text' : testID,
    numberOfLines: 1,
    ellipsizeMode: 'tail',
    ...textClassProps(readOnlyTextClassName, [
      resolvedStyles.input,
      {
        color: hasValue
          ? theme.semantic.colorForeground
          : (textInputProps.placeholderTextColor ?? theme.semantic.colorMuted),
        flexShrink: 1,
        textAlign: resolvedTextAlign ?? (isCenteredReadOnly ? 'center' : 'left'),
      },
      styles?.input,
      hasValue
        ? undefined
        : { color: textInputProps.placeholderTextColor ?? theme.semantic.colorMuted },
    ]),
  })
  const contentChildren = readOnly ? (
    <>
      {prefixNode}
      {readOnlyText}
      {suffixNode}
    </>
  ) : (
    <>
      {prefixNode}
      {input}
      {suffixNode}
    </>
  )
  const content = readOnly
    ? createElement(
        Pressable,
        {
          testID: testID === undefined ? undefined : testID + '-content',
          ...viewClassProps(contentClassName, [
            resolvedStyles.content,
            isCenteredReadOnly ? { justifyContent: 'center' } : undefined,
            styles?.content,
          ]),
          onPress,
          disabled,
          accessible: textInputProps.accessible ?? true,
          accessibilityRole: textInputProps.accessibilityRole ?? (onPress ? 'button' : 'search'),
          accessibilityLabel: textInputProps.accessibilityLabel,
          accessibilityHint: textInputProps.accessibilityHint,
          accessibilityState: {
            ...textInputProps.accessibilityState,
            disabled: disabled || textInputProps.accessibilityState?.disabled || false,
          },
          accessibilityValue: textInputProps.accessibilityValue,
          accessibilityActions: textInputProps.accessibilityActions,
          onAccessibilityAction: textInputProps.onAccessibilityAction,
        } as PressableProps,
        contentChildren,
      )
    : createElement(
        View,
        {
          testID: testID === undefined ? undefined : testID + '-content',
          ...viewClassProps(contentClassName, [
            resolvedStyles.content,
            isCenteredReadOnly ? { justifyContent: 'center' } : undefined,
            styles?.content,
          ]),
        } as ViewProps,
        contentChildren,
      )

  return createElement(
    View,
    {
      testID: testID === undefined ? undefined : testID + '-root',
      ...viewClassProps(rootClassName, [styles?.root, style]),
    } as ViewProps,
    createElement(
      View,
      {
        testID: testID === undefined ? undefined : testID + '-container',
        ...viewClassProps(containerClassName, [resolvedStyles.container, styles?.container]),
      } as ViewProps,
      content,
      clearable && hasValue && !isCenteredReadOnly
        ? createElement(
            Pressable,
            {
              testID: testID === undefined ? undefined : testID + '-clear',
              ...viewClassProps(clearClassName, [resolvedStyles.clear, styles?.clear]),
              onPress: handleClearPress,
              disabled: isClearDisabled,
              hitSlop: 4,
              accessibilityRole: 'button',
              accessibilityLabel: '清除输入',
              accessibilityState: { disabled: isClearDisabled },
            } as PressableProps,
            renderTextContent(renderedClearIcon),
          )
        : null,
    ),
    showCancel
      ? createElement(
          Pressable,
          {
            testID: testID === undefined ? undefined : testID + '-cancel',
            ...viewClassProps(cancelClassName, [resolvedStyles.cancel, styles?.cancel]),
            onPress: onCancel,
            disabled,
            accessibilityRole: 'button',
            accessibilityState: { disabled },
          } as PressableProps,
          renderTextContent(
            cancelText,
            textClassProps(cancelTextClassName, [resolvedStyles.cancelText, styles?.cancelText]),
          ),
        )
      : null,
  )
})

SearchBar.displayName = 'SearchBar'
