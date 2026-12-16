import { createElement, forwardRef, useState } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Platform, Pressable, TextInput, View } from 'react-native'
import type { PressableProps, TextInputProps, ViewProps } from 'react-native'
import { Icon } from '../icon'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import { getTextSelectionColor } from '../style/selection-color'
import { getDefaultSingleLineTextInputAdapter } from '../style/default-single-line-text-input'
import { omitUnsupportedImeTextInputProps } from '../style/ime-text-input-props'
import { semanticClassName } from '../style/semantic'
import {
  getNativeSingleLineTextInputStyle,
  getSingleLineTextInputStyle,
} from '../style/single-line-text-input'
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
    allowClear,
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
  const theme = useTsukiTheme()
  const { semantic } = theme
  const hasError = Boolean(error)
  const isMultiline = Boolean(textInputProps.multiline)
  const inlineSingleLineMinHeight = Math.max(24, Math.ceil(theme.components.Input.fontSize * 1.5))
  const rootCrossAxisAlignment = showCount
    ? 'items-stretch'
    : isMultiline
      ? 'items-start'
      : 'items-center'
  const rootLayout = showCount ? 'flex-col items-stretch' : `flex-row ${rootCrossAxisAlignment}`
  const resolvedAllowClear = allowClear ?? !isMultiline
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
        ? `w-full ${rootLayout} rounded-tsuki-input border border-tsuki-border bg-tsuki-surface px-3`
        : `w-full ${rootLayout} bg-transparent`,
      showCount ? 'overflow-hidden' : undefined,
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
    'min-w-0 flex-1 text-tsuki-input-font-size text-tsuki-foreground placeholder:text-tsuki-muted',
    isMultiline ? undefined : !bordered ? undefined : showCount ? 'h-tsuki-input' : 'h-full',
  ])
  const {
    cursorColor,
    selectionHandleColor,
    textAlignVertical,
    includeFontPadding,
    ...safeTextInputProps
  } = textInputProps as typeof textInputProps & { includeFontPadding?: boolean }
  const resolvedInputStyle = {
    flex: 1,
    minWidth: 0,
    ...(!isMultiline && bordered
      ? { height: showCount ? theme.components.Input.height : ('100%' as const) }
      : {}),
    ...(!isMultiline && !bordered ? { minHeight: inlineSingleLineMinHeight } : {}),
    ...(isMultiline
      ? {
          paddingTop: 0,
          paddingBottom: 0,
          ...(Platform.OS === 'android' ? { paddingLeft: 0, paddingRight: 0 } : {}),
          alignSelf: 'stretch' as const,
          textAlignVertical: textAlignVertical ?? 'top',
        }
      : {}),
    color: semantic.colorForeground,
    fontSize: theme.components.Input.fontSize,
    fontFamily: theme.typography.fontFamily,
  }
  const isEditable = !disabled && !readOnly && editable !== false
  const canClear = Boolean(resolvedAllowClear) && isEditable && currentValue.length > 0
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

  const customAdapter = !isMultiline
    ? (theme.singleLineTextInput ?? getDefaultSingleLineTextInputAdapter())
    : undefined
  const usesNativeSingleLineAdapter =
    customAdapter?.mode === 'native-single-line' && Platform.OS === 'ios'
  const usesReactNativeTextInput = !usesNativeSingleLineAdapter
  const NativeTextInput = (customAdapter?.Component ?? TextInput) as typeof TextInput
  const resolvedTextInputProps = usesNativeSingleLineAdapter
    ? omitUnsupportedImeTextInputProps(safeTextInputProps)
    : safeTextInputProps
  const resolvedClassStyle = isHarmony() ? resolveClassName(inputClassName).text : undefined
  const singleLineStyle = usesNativeSingleLineAdapter
    ? getNativeSingleLineTextInputStyle(
        [resolvedClassStyle, resolvedInputStyle, styles?.input],
        theme.components.Input.fontSize,
        bordered ? theme.components.Input.height : undefined,
      )
    : getSingleLineTextInputStyle(
        [resolvedClassStyle, resolvedInputStyle, styles?.input],
        theme.components.Input.fontSize,
        bordered ? theme.components.Input.height : undefined,
      )
  const inputStyle = isMultiline
    ? [resolvedClassStyle, resolvedInputStyle, styles?.input]
    : singleLineStyle
  const input = createElement(NativeTextInput, {
    ...resolvedTextInputProps,
    key: 'input',
    secureTextEntry: isVisibilityToggleEnabled
      ? !isPasswordVisible
      : textInputProps.secureTextEntry,
    value: resolvedAllowClear ? currentValue : value,
    defaultValue,
    maxLength,
    onChangeText: handleChangeText,
    ref,
    ...(isMultiline
      ? {
          scrollEnabled: textInputProps.scrollEnabled ?? true,
          ...(Platform.OS === 'android'
            ? {
                nestedScrollEnabled:
                  (textInputProps as { nestedScrollEnabled?: boolean }).nestedScrollEnabled ?? true,
              }
            : {}),
        }
      : {}),
    ...(usesReactNativeTextInput && Platform.OS === 'android'
      ? {
          cursorColor: cursorColor ?? semantic.colorPrimary,
          selectionColor:
            textInputProps.selectionColor ?? getTextSelectionColor(semantic.colorPrimary, 0.25),
          selectionHandleColor: selectionHandleColor ?? semantic.colorPrimary,
        }
      : {
          selectionColor: textInputProps.selectionColor ?? semantic.colorPrimary,
        }),
    ...(usesReactNativeTextInput && Platform.OS === 'android'
      ? { textAlignVertical: textAlignVertical ?? (isMultiline ? 'top' : 'center') }
      : {}),
    // AndroidTextInputNativeComponent supports this prop although RN's public
    // TextInputProps type does not declare it.
    ...(usesReactNativeTextInput && Platform.OS === 'android'
      ? isMultiline
        ? includeFontPadding === undefined
          ? {}
          : { includeFontPadding }
        : { includeFontPadding: includeFontPadding ?? false }
      : {}),
    placeholderTextColor: textInputProps.placeholderTextColor ?? semantic.colorMuted,
    accessibilityHint: error
      ? [accessibilityHint, error].filter(Boolean).join('. ')
      : accessibilityHint,
    accessibilityState: {
      ...accessibilityState,
      disabled: disabled || accessibilityState?.disabled,
    },
    ...(usesNativeSingleLineAdapter || isHarmony() ? {} : { className: inputClassName }),
    style: inputStyle,
    editable: disabled || readOnly ? false : editable,
    readOnly,
  } as TextInputProps & RefAttributes<ComponentRef<typeof TextInput>>)

  const accessories = [
    prefix != null && prefix !== false
      ? createElement(
          View,
          {
            key: 'prefix',
            ...(isHarmony()
              ? {
                  style: [
                    resolveClassName(
                      semanticClassName(
                        classNames,
                        'prefix',
                        'mr-2 flex-row items-center justify-center shrink-0',
                      ),
                    ).view,
                    styles?.prefix,
                  ],
                }
              : {
                  className: semanticClassName(
                    classNames,
                    'prefix',
                    'mr-2 flex-row items-center justify-center shrink-0',
                  ),
                  style: styles?.prefix,
                }),
          } as ViewProps & { key: string },
          renderTextContent(prefix),
        )
      : null,
    input,
    canClear
      ? createElement(
          Pressable,
          {
            key: 'clear',
            testID: textInputProps.testID ? `${textInputProps.testID}-clear` : undefined,
            ...(isHarmony()
              ? {
                  style: [
                    resolveClassName(
                      semanticClassName(
                        classNames,
                        'clear',
                        'ml-2 min-h-6 min-w-6 items-center justify-center',
                      ),
                    ).view,
                    styles?.clear,
                  ],
                }
              : {
                  className: semanticClassName(
                    classNames,
                    'clear',
                    'ml-2 min-h-6 min-w-6 items-center justify-center',
                  ),
                  style: styles?.clear,
                }),
            onPress: handleClear,
            hitSlop: 6,
            accessibilityRole: 'button',
            accessibilityLabel: '清除输入',
          } as PressableProps & { key: string },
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
            ...(isHarmony()
              ? {
                  style: [
                    resolveClassName(
                      semanticClassName(
                        classNames,
                        'visibilityToggle',
                        'ml-2 min-h-6 min-w-6 items-center justify-center',
                      ),
                    ).view,
                    styles?.visibilityToggle,
                  ],
                }
              : {
                  className: semanticClassName(
                    classNames,
                    'visibilityToggle',
                    'ml-2 min-h-6 min-w-6 items-center justify-center',
                  ),
                  style: styles?.visibilityToggle,
                }),
            onPress: handleVisibilityToggle,
            disabled: !isEditable,
            hitSlop: 6,
            accessibilityRole: 'button',
            accessibilityLabel: isPasswordVisible ? '隐藏密码' : '显示密码',
            accessibilityState: { disabled: !isEditable },
          } as PressableProps & { key: string },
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
            ...(isHarmony()
              ? {
                  style: [
                    resolveClassName(
                      semanticClassName(
                        classNames,
                        'suffix',
                        'ml-2 flex-row items-center justify-center shrink-0',
                      ),
                    ).view,
                    styles?.suffix,
                  ],
                }
              : {
                  className: semanticClassName(
                    classNames,
                    'suffix',
                    'ml-2 flex-row items-center justify-center shrink-0',
                  ),
                  style: styles?.suffix,
                }),
          } as ViewProps & { key: string },
          renderTextContent(suffix),
        )
      : null,
  ]

  const inlineSingleLineStyle =
    !bordered && !isMultiline ? { minHeight: inlineSingleLineMinHeight } : undefined
  const multilineInputAreaStyle = isMultiline
    ? [{ flexGrow: 1, flexShrink: 1, minHeight: 0, width: '100%' as const }, inlineSingleLineStyle]
    : inlineSingleLineStyle
  const countContainerStyle = { flexShrink: 0 }
  return createElement(
    View,
    // NativeWind v4 and v5 resolve this inline style after the className utilities.
    {
      ...(isHarmony()
        ? {
            style: [
              styles?.root,
              resolveClassName(rootClassName).view,
              inlineSingleLineStyle,
              style,
            ],
          }
        : {
            className: rootClassName,
            style: [styles?.root, inlineSingleLineStyle, style],
          }),
    } as ViewProps,
    showCount
      ? createElement(
          View,
          {
            ...(isHarmony()
              ? {
                  style: [
                    resolveClassName(
                      `w-full min-w-0 flex-row ${isMultiline ? 'items-start' : 'items-center'}`,
                    ).view,
                    multilineInputAreaStyle,
                  ],
                }
              : {
                  className: `w-full min-w-0 flex-row ${isMultiline ? 'items-start' : 'items-center'}`,
                  style: multilineInputAreaStyle,
                }),
          } as ViewProps & { className?: string },
          ...accessories,
        )
      : accessories,
    countContent != null && countContent !== false
      ? createElement(
          View,
          {
            ...(isHarmony()
              ? {
                  style: [
                    resolveClassName('w-full shrink-0 items-end pt-1').view,
                    countContainerStyle,
                  ],
                }
              : {
                  className: 'w-full shrink-0 items-end pt-1',
                  style: countContainerStyle,
                }),
          } as ViewProps & { className?: string },
          renderTextContent(countContent, {
            className: semanticClassName(
              classNames,
              'count',
              'text-tsuki-input-count-font-size text-tsuki-muted',
            ),
            style: styles?.count,
          }),
        )
      : null,
  )
})

Input.displayName = 'Input'
