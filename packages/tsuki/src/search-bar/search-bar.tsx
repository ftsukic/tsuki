import {
  createElement,
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Platform, Pressable, TextInput, View } from 'react-native'
import type {
  PressableProps,
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import { Icon } from '../icon'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import { semanticClassName } from '../style/semantic'
import { getSingleLineTextInputStyle } from '../style/single-line-text-input'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { getSearchBarStyles } from './style'
import type { SearchBarProps, SearchBarRef } from './types'

function viewClassProps(className?: string, style?: StyleProp<ViewStyle>) {
  return isHarmony() ? { style: [resolveClassName(className).view, style] } : { className, style }
}

function textClassProps(className: string, style?: StyleProp<TextStyle>) {
  return isHarmony() ? { style: [resolveClassName(className).text, style] } : { className, style }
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
    showCancel = false,
    cancelText = '取消',
    readOnly = false,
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
  const contentClassName = semanticClassName(
    classNames,
    'content',
    'min-w-0 flex-1 flex-row items-center',
  )
  const inputClassName = semanticClassName(
    classNames,
    'input',
    'min-w-0 flex-1 h-full text-tsuki-foreground placeholder:text-tsuki-muted',
  )
  const prefixClassName = semanticClassName(classNames, 'prefix', 'flex-row items-center')
  const suffixClassName = semanticClassName(classNames, 'suffix', 'flex-row items-center')
  const clearClassName = semanticClassName(classNames, 'clear', 'items-center justify-center')
  const cancelClassName = semanticClassName(classNames, 'cancel', 'items-center justify-center')
  const cancelTextClassName = semanticClassName(classNames, 'cancelText', 'text-sm font-medium')
  const harmonyInputStyles = isHarmony() ? resolveClassName(inputClassName) : undefined
  const inputStyle = getSingleLineTextInputStyle(
    harmonyInputStyles
      ? [
          { ...harmonyInputStyles.text, ...harmonyInputStyles.view },
          resolvedStyles.input,
          styles?.input,
        ]
      : [resolvedStyles.input, styles?.input],
  )
  const input = createElement(TextInput, {
    ...textInputProps,
    ref: inputRef,
    testID,
    value: currentValue,
    editable: isEditable,
    returnKeyType: textInputProps.returnKeyType ?? 'search',
    onChangeText: handleChangeText,
    onSubmitEditing: handleSubmitEditing,
    accessibilityRole: readOnly ? undefined : (textInputProps.accessibilityRole ?? 'search'),
    cursorColor: textInputProps.cursorColor ?? theme.semantic.colorPrimary,
    selectionColor: textInputProps.selectionColor ?? theme.semantic.colorPrimary,
    accessibilityState: {
      ...textInputProps.accessibilityState,
      disabled: disabled || textInputProps.accessibilityState?.disabled || false,
    },
    pointerEvents: readOnly ? 'none' : undefined,
    accessible: readOnly ? false : textInputProps.accessible,
    textAlignVertical: textInputProps.textAlignVertical ?? 'center',
    // AndroidTextInputNativeComponent supports this prop although RN's public
    // TextInputProps type does not declare it.
    ...(Platform.OS !== 'web' ? { includeFontPadding: false } : {}),
    placeholderTextColor: textInputProps.placeholderTextColor ?? theme.semantic.colorMuted,
    ...(harmonyInputStyles
      ? { style: inputStyle }
      : { className: inputClassName, style: inputStyle }),
  } as TextInputProps & RefAttributes<ComponentRef<typeof TextInput>>)
  const contentChildren = (
    <>
      {renderedPrefix != null && renderedPrefix !== false
        ? createElement(
            View,
            {
              testID: testID === undefined ? undefined : testID + '-prefix',
              ...viewClassProps(prefixClassName, [resolvedStyles.prefix, styles?.prefix]),
            } as ViewProps,
            renderTextContent(renderedPrefix),
          )
        : null}
      {input}
      {suffix != null && suffix !== false
        ? createElement(
            View,
            {
              testID: testID === undefined ? undefined : testID + '-suffix',
              ...viewClassProps(suffixClassName, [resolvedStyles.suffix, styles?.suffix]),
            } as ViewProps,
            renderTextContent(suffix),
          )
        : null}
    </>
  )
  const content = readOnly
    ? createElement(
        Pressable,
        {
          testID: testID === undefined ? undefined : testID + '-content',
          ...viewClassProps(contentClassName, [resolvedStyles.content, styles?.content]),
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
          ...viewClassProps(contentClassName, [resolvedStyles.content, styles?.content]),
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
      clearable && currentValue.length > 0
        ? createElement(
            Pressable,
            {
              testID: testID === undefined ? undefined : testID + '-clear',
              ...viewClassProps(clearClassName, [resolvedStyles.clear, styles?.clear]),
              onPress: handleClear,
              disabled,
              hitSlop: 4,
              accessibilityRole: 'button',
              accessibilityLabel: '清除输入',
              accessibilityState: { disabled },
            } as PressableProps,
            createElement(Icon, {
              name: 'CloseOutlined',
              size: 16,
              color: theme.semantic.colorMuted,
              accessible: false,
            }),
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
