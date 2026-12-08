import { createElement, forwardRef, useState } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Platform, Pressable, TextInput, View } from 'react-native'
import type { PressableProps, TextInputProps, ViewProps } from 'react-native'
import { Icon } from '../icon'
import { semanticClassName } from '../style/semantic'
import { getSingleLineTextInputStyle } from '../style/single-line-text-input'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import type { InputProps } from './types'

export const Input = forwardRef<ComponentRef<typeof TextInput>, InputProps>(function Input(
  {
    bordered = true,
    disabled = false,
    editable,
    error,
    prefix,
    suffix,
    allowClear = false,
    onClear,
    visibilityToggle = false,
    showCount = false,
    value,
    defaultValue,
    maxLength,
    onChangeText,
    className,
    classNames,
    style,
    styles,
    accessibilityState,
    accessibilityHint,
    readOnly,
    ...textInputProps
  },
  ref,
) {
  const { semantic } = useTsukiTheme()
  const hasError = Boolean(error)
  const isMultiline = Boolean(textInputProps.multiline)
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? '')
  const currentValue = value === undefined ? uncontrolledValue : (value ?? '')
  const visibilityOptions = typeof visibilityToggle === 'object' ? visibilityToggle : undefined
  const isVisibilityControlled = visibilityOptions?.visible !== undefined
  const [uncontrolledVisibility, setUncontrolledVisibility] = useState(false)
  const isPasswordVisible = isVisibilityControlled
    ? (visibilityOptions.visible ?? false)
    : uncontrolledVisibility
  const isVisibilityToggleEnabled = Boolean(visibilityToggle)
  const count = currentValue.length
  const countContent =
    typeof showCount === 'function'
      ? showCount({ count, maxLength })
      : showCount
        ? maxLength === undefined
          ? String(count)
          : `${count}/${maxLength}`
        : null
  const rootClassName = semanticClassName(
    classNames,
    'root',
    [
      bordered
        ? 'w-full flex-row items-center rounded-tsuki-input border border-tsuki-border bg-tsuki-surface px-3'
        : 'w-full flex-row items-center bg-transparent',
      showCount ? 'flex-col' : undefined,
      bordered
        ? isMultiline || showCount
          ? 'min-h-tsuki-input py-2'
          : 'h-tsuki-input'
        : undefined,
      bordered && hasError ? 'border-tsuki-danger' : undefined,
      disabled ? 'opacity-tsuki-input-disabled-opacity' : undefined,
    ],
    className,
  )
  const inputClassName = semanticClassName(classNames, 'input', [
    'min-w-0 flex-1 text-tsuki-foreground placeholder:text-tsuki-muted',
    isMultiline ? undefined : !bordered ? undefined : showCount ? 'h-tsuki-input' : 'h-full',
  ])
  const isEditable = !disabled && !readOnly && editable !== false
  const canClear = Boolean(allowClear) && isEditable && currentValue.length > 0
  const customClearIcon =
    typeof allowClear === 'object' && allowClear !== null ? allowClear.clearIcon : undefined

  const handleChangeText = (nextValue: string) => {
    if (value === undefined) setUncontrolledValue(nextValue)
    onChangeText?.(nextValue)
  }
  const handleClear = () => {
    if (!canClear) return
    if (value === undefined) setUncontrolledValue('')
    onChangeText?.('')
    onClear?.()
  }
  const handleVisibilityToggle = () => {
    if (!isEditable || !isVisibilityToggleEnabled) return
    const nextVisible = !isPasswordVisible
    if (!isVisibilityControlled) setUncontrolledVisibility(nextVisible)
    visibilityOptions?.onVisibleChange?.(nextVisible)
  }

  const input = createElement(TextInput, {
    ...textInputProps,
    key: 'input',
    secureTextEntry: isVisibilityToggleEnabled
      ? !isPasswordVisible
      : textInputProps.secureTextEntry,
    value: allowClear ? currentValue : value,
    defaultValue,
    maxLength,
    onChangeText: handleChangeText,
    ref,
    cursorColor: textInputProps.cursorColor ?? semantic.colorPrimary,
    selectionColor: textInputProps.selectionColor ?? semantic.colorPrimary,
    textAlignVertical: textInputProps.textAlignVertical ?? (isMultiline ? 'top' : 'center'),
    // AndroidTextInputNativeComponent supports this prop although RN's public
    // TextInputProps type does not declare it.
    ...(!isMultiline && Platform.OS !== 'web' ? { includeFontPadding: false } : {}),
    accessibilityHint: error
      ? [accessibilityHint, error].filter(Boolean).join('. ')
      : accessibilityHint,
    accessibilityState: {
      ...accessibilityState,
      disabled: disabled || accessibilityState?.disabled,
    },
    className: inputClassName,
    editable: disabled || readOnly ? false : editable,
    readOnly,
    style: isMultiline ? styles?.input : getSingleLineTextInputStyle(styles?.input),
  } as TextInputProps & RefAttributes<ComponentRef<typeof TextInput>>)

  const accessories = [
    prefix != null && prefix !== false
      ? createElement(
          View,
          {
            key: 'prefix',
            className: semanticClassName(classNames, 'prefix', 'mr-2'),
            style: styles?.prefix,
          } as ViewProps,
          prefix,
        )
      : null,
    input,
    canClear
      ? createElement(
          Pressable,
          {
            key: 'clear',
            testID: textInputProps.testID ? `${textInputProps.testID}-clear` : undefined,
            className: semanticClassName(
              classNames,
              'clear',
              'ml-2 min-h-7 min-w-7 items-center justify-center',
            ),
            style: styles?.clear,
            onPress: handleClear,
            hitSlop: 4,
            accessibilityRole: 'button',
            accessibilityLabel: '清除输入',
          } as PressableProps,
          renderTextContent(
            customClearIcon === undefined
              ? createElement(Icon, {
                  name: 'CloseCircleFilled',
                  size: 16,
                  color: semantic.colorMuted,
                  testID: textInputProps.testID ? `${textInputProps.testID}-clear-icon` : undefined,
                  accessible: false,
                })
              : customClearIcon,
          ),
        )
      : null,
    isVisibilityToggleEnabled
      ? createElement(
          Pressable,
          {
            key: 'visibility-toggle',
            testID: textInputProps.testID
              ? `${textInputProps.testID}-visibility-toggle`
              : undefined,
            className: semanticClassName(
              classNames,
              'visibilityToggle',
              'ml-2 min-h-7 min-w-7 items-center justify-center',
            ),
            style: styles?.visibilityToggle,
            onPress: handleVisibilityToggle,
            disabled: !isEditable,
            hitSlop: 4,
            accessibilityRole: 'button',
            accessibilityLabel: isPasswordVisible ? '隐藏密码' : '显示密码',
            accessibilityState: { disabled: !isEditable },
          } as PressableProps,
          renderTextContent(
            visibilityOptions?.iconRender
              ? visibilityOptions.iconRender(isPasswordVisible)
              : createElement(Icon, {
                  name: isPasswordVisible ? 'EyeOutlined' : 'EyeInvisibleOutlined',
                  size: 18,
                  color: semantic.colorMuted,
                  testID: textInputProps.testID
                    ? `${textInputProps.testID}-visibility-icon`
                    : undefined,
                  accessible: false,
                }),
          ),
        )
      : null,
    suffix != null && suffix !== false
      ? createElement(
          View,
          {
            key: 'suffix',
            className: semanticClassName(classNames, 'suffix', 'ml-2'),
            style: styles?.suffix,
          } as ViewProps,
          suffix,
        )
      : null,
  ]

  return createElement(
    View,
    // NativeWind v4 and v5 resolve this inline style after the className utilities.
    { className: rootClassName, style: [styles?.root, style] } as ViewProps,
    showCount
      ? createElement(
          View,
          {
            className: `w-full flex-row ${isMultiline ? 'items-start' : 'items-center'}`,
          } as ViewProps & { className?: string },
          ...accessories,
        )
      : accessories,
    countContent != null && countContent !== false
      ? createElement(
          View,
          { className: 'w-full items-end pt-1' } as ViewProps & { className?: string },
          renderTextContent(countContent, {
            className: semanticClassName(classNames, 'count', 'text-xs text-tsuki-muted'),
            style: styles?.count,
          }),
        )
      : null,
  )
})

Input.displayName = 'Input'
