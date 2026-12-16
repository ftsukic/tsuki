import { Fragment, createElement, forwardRef, isValidElement, useState } from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type {
  LayoutChangeEvent,
  PressableProps,
  TextStyle,
  ViewProps,
  ViewStyle,
} from 'react-native'
import { Icon } from '../icon'
import { Input } from '../input'
import type { InputProps } from '../input'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import {
  FIELD_CLASS_NAMES,
  FIELD_FEEDBACK_GAP,
  FIELD_LABEL_GAP,
  FIELD_VERTICAL_LABEL_GAP,
} from './style'
import type { FieldProps, FieldStatus } from './types'

function isRenderable(value: ReactNode): boolean {
  return value !== undefined && value !== null && value !== false && value !== ''
}

function getPrimitiveText(value: ReactNode): string | undefined {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return String(value)
  }
  if (Array.isArray(value)) {
    const parts = value.map(getPrimitiveText)
    return parts.every((part): part is string => part !== undefined) ? parts.join('') : undefined
  }
  if (isValidElement<{ children?: ReactNode }>(value) && value.type === Fragment) {
    return getPrimitiveText(value.props.children)
  }
  return undefined
}

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function alignToFlex(align: 'left' | 'center' | 'right') {
  if (align === 'center') return 'center'
  if (align === 'right') return 'flex-end'
  return 'flex-start'
}

export const Field = forwardRef<ComponentRef<typeof View>, FieldProps>(function Field(
  {
    children,
    label,
    required = false,
    labelWidth: labelWidthProp,
    labelAlign = 'left',
    layout = 'horizontal',
    controlAlign = 'left',
    status = 'default',
    error,
    help,
    prefix,
    suffix,
    extra,
    showArrow = false,
    bordered = true,
    disabled = false,
    readOnly = false,
    onPress,
    value,
    defaultValue,
    onChangeText,
    placeholder,
    clearable,
    secureTextEntry,
    multiline,
    maxLength,
    showCount,
    keyboardType,
    returnKeyType,
    inputProps,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    accessibilityState,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Field
  const fallbackLabelWidth = positiveOr(tokens.labelWidth, 72)
  const isAutoLabelWidth = labelWidthProp === 'auto'
  const labelWidth = isAutoLabelWidth
    ? undefined
    : positiveOr(
        typeof labelWidthProp === 'number' ? labelWidthProp : undefined,
        fallbackLabelWidth,
      )
  const [measuredLabelWidth, setMeasuredLabelWidth] = useState(0)
  const paddingHorizontal = nonNegativeOr(tokens.paddingHorizontal, 16)
  const paddingVertical = nonNegativeOr(tokens.paddingVertical, 12)
  const labelFontSize = positiveOr(tokens.labelFontSize, 15)
  const labelLineHeight = positiveOr(tokens.labelLineHeight, 22)
  const feedbackFontSize = positiveOr(tokens.feedbackFontSize, 12)
  const feedbackLineHeight = positiveOr(tokens.feedbackLineHeight, 16)
  const cellIconSize = positiveOr(theme.components.Cell.iconSize, 16)
  const cellMinHeight = positiveOr(theme.components.Cell.minHeight, 44)
  const hasError = isRenderable(error)
  const effectiveStatus: FieldStatus = hasError ? 'error' : status
  const hasHelp = isRenderable(help)
  const hasChildren = children !== undefined
  const isReadOnlyPressableInput = !hasChildren && Boolean(readOnly) && Boolean(onPress)
  const hasLabel = isRenderable(label)
  const labelText = getPrimitiveText(label)
  const isDisabled = Boolean(disabled)
  const isMultiline = Boolean(multiline ?? inputProps?.multiline)

  const rootClassName = semanticClassName(classNames, 'root', FIELD_CLASS_NAMES.root, className)
  const rowClassName = semanticClassName(classNames, 'row', FIELD_CLASS_NAMES.row)
  const labelClassName = semanticClassName(classNames, 'label', FIELD_CLASS_NAMES.label)
  const labelContainerClassName = semanticClassName(
    classNames,
    'labelContainer',
    FIELD_CLASS_NAMES.labelContainer,
  )
  const controlClassName = semanticClassName(classNames, 'control', FIELD_CLASS_NAMES.control)
  const prefixClassName = semanticClassName(classNames, 'prefix', FIELD_CLASS_NAMES.prefix)
  const suffixClassName = semanticClassName(classNames, 'suffix', FIELD_CLASS_NAMES.suffix)
  const extraClassName = semanticClassName(classNames, 'extra', FIELD_CLASS_NAMES.extra)
  const arrowClassName = semanticClassName(classNames, 'arrow', FIELD_CLASS_NAMES.arrow)
  const feedbackClassName = semanticClassName(classNames, 'feedback', FIELD_CLASS_NAMES.feedback)
  const errorClassName = semanticClassName(classNames, 'error', FIELD_CLASS_NAMES.error)
  const helpClassName = semanticClassName(classNames, 'help', FIELD_CLASS_NAMES.help)
  const dividerClassName = semanticClassName(classNames, 'divider', FIELD_CLASS_NAMES.divider)

  const labelTextStyle: TextStyle = {
    color: theme.semantic.colorForeground,
    fontFamily: theme.typography.fontFamily,
    fontSize: labelFontSize,
    lineHeight: labelLineHeight,
    textAlign: labelAlign,
  }
  const requiredStarStyle: TextStyle = {
    color: theme.semantic.colorDanger,
    fontFamily: theme.typography.fontFamily,
    fontSize: labelFontSize,
    lineHeight: labelLineHeight,
    marginLeft: 2,
  }
  const labelWrapperStyle: ViewStyle =
    layout === 'horizontal'
      ? {
          ...(isAutoLabelWidth ? {} : { width: labelWidth }),
          flexShrink: 0,
          marginRight: FIELD_LABEL_GAP,
        }
      : {
          width: '100%',
          marginBottom: FIELD_VERTICAL_LABEL_GAP,
        }
  const labelRowStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: alignToFlex(labelAlign),
  }
  const shouldMeasureAutoLabelWidth = isAutoLabelWidth && layout === 'horizontal'
  const handleLabelContainerLayout = (event: LayoutChangeEvent) => {
    if (!shouldMeasureAutoLabelWidth) return
    const nextWidth = event.nativeEvent?.layout?.width
    if (typeof nextWidth !== 'number' || !Number.isFinite(nextWidth) || nextWidth <= 0) return
    setMeasuredLabelWidth((currentWidth) => (currentWidth === nextWidth ? currentWidth : nextWidth))
  }

  const labelNode =
    hasLabel || required
      ? createElement(
          View,
          {
            key: 'label',
            className: labelContainerClassName,
            style: [labelWrapperStyle, styles?.labelContainer],
            ...(shouldMeasureAutoLabelWidth ? { onLayout: handleLabelContainerLayout } : {}),
            testID: testID ? `${testID}-label` : undefined,
          } as ViewProps & { className?: string; onLayout?: (event: LayoutChangeEvent) => void },
          createElement(
            View,
            { style: labelRowStyle } as ViewProps,
            hasLabel
              ? renderTextContent(label, {
                  className: labelClassName,
                  style: [labelTextStyle, styles?.label],
                })
              : null,
            required
              ? renderTextContent('*', {
                  style: requiredStarStyle,
                })
              : null,
          ),
        )
      : null

  const errorFeedbackText = hasError ? getPrimitiveText(error) : undefined
  const mergedInputProps: InputProps = {
    ...inputProps,
    ...(value !== undefined ? { value } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    ...(onChangeText !== undefined ? { onChangeText } : {}),
    ...(placeholder !== undefined ? { placeholder } : {}),
    ...(secureTextEntry !== undefined ? { secureTextEntry } : {}),
    ...(multiline !== undefined ? { multiline } : {}),
    ...(maxLength !== undefined ? { maxLength } : {}),
    ...(keyboardType !== undefined ? { keyboardType } : {}),
    ...(returnKeyType !== undefined ? { returnKeyType } : {}),
    ...(showCount !== undefined ? { showCount } : {}),
    ...(clearable !== undefined ? { allowClear: clearable } : {}),
    ...(errorFeedbackText !== undefined ? { error: errorFeedbackText } : {}),
    textAlign: inputProps?.textAlign ?? (controlAlign === 'right' ? 'right' : undefined),
    bordered: false,
    disabled: isDisabled,
    readOnly: Boolean(readOnly),
    ...(isReadOnlyPressableInput ? { pointerEvents: 'none' as const, accessible: false } : {}),
    testID: inputProps?.testID ?? (testID ? `${testID}-input` : undefined),
  }
  const resolvedInputProps: InputProps = {
    ...mergedInputProps,
    accessibilityLabel: inputProps?.accessibilityLabel ?? labelText,
  }

  const controlContent = hasChildren
    ? renderTextContent(children, {
        style: {
          color: theme.semantic.colorForeground,
          fontFamily: theme.typography.fontFamily,
          fontSize: labelFontSize,
          lineHeight: labelLineHeight,
          textAlign: controlAlign,
        },
      })
    : createElement(Input, resolvedInputProps as InputProps)

  const accessoryBaseStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  }
  const prefixNode = isRenderable(prefix)
    ? createElement(
        View,
        {
          key: 'prefix',
          className: prefixClassName,
          style: [accessoryBaseStyle, styles?.prefix],
        } as ViewProps & { className?: string },
        renderTextContent(prefix),
      )
    : null
  const suffixNode = isRenderable(suffix)
    ? createElement(
        View,
        {
          key: 'suffix',
          className: suffixClassName,
          style: [accessoryBaseStyle, styles?.suffix],
        } as ViewProps & { className?: string },
        renderTextContent(suffix),
      )
    : null
  const extraNode = isRenderable(extra)
    ? createElement(
        View,
        {
          key: 'extra',
          className: extraClassName,
          style: [accessoryBaseStyle, styles?.extra],
        } as ViewProps & { className?: string },
        renderTextContent(extra),
      )
    : null
  const arrowNode = showArrow
    ? createElement(
        View,
        {
          key: 'arrow',
          accessible: false,
          pointerEvents: 'none',
          className: arrowClassName,
          testID: testID ? `${testID}-arrow` : undefined,
          style: [
            {
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: 4,
            },
            styles?.arrow,
          ],
        } as ViewProps & { className?: string },
        createElement(Icon, {
          name: 'RightOutlined',
          size: cellIconSize,
          color: theme.semantic.colorMuted,
          accessible: false,
        }),
      )
    : null

  const controlGroupNode = createElement(
    View,
    {
      key: 'control-group',
      style: {
        flex: layout === 'horizontal' ? 1 : undefined,
        width: layout === 'vertical' ? '100%' : undefined,
        minWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
      },
    } as ViewProps,
    prefixNode,
    createElement(
      View,
      {
        key: 'control',
        className: controlClassName,
        testID: testID ? `${testID}-control` : undefined,
        ...(isReadOnlyPressableInput ? { pointerEvents: 'none' as const } : {}),
        style: [
          {
            flex: 1,
            minWidth: 0,
            ...(hasChildren && controlAlign === 'right'
              ? {
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                }
              : undefined),
          },
          styles?.control,
        ],
      } as ViewProps & { className?: string },
      controlContent,
    ),
    suffixNode,
    extraNode,
    arrowNode,
  )

  const feedbackTextStyle: TextStyle = {
    fontFamily: theme.typography.fontFamily,
    fontSize: feedbackFontSize,
    lineHeight: feedbackLineHeight,
  }
  const helpColor = hasError
    ? theme.semantic.colorMuted
    : effectiveStatus === 'warning'
      ? theme.semantic.colorWarning
      : effectiveStatus === 'error'
        ? theme.semantic.colorDanger
        : theme.semantic.colorMuted
  const helpNode = hasHelp
    ? renderTextContent(help, {
        className: helpClassName,
        style: [feedbackTextStyle, { color: helpColor }, styles?.help],
      })
    : null
  const errorNode = hasError
    ? createElement(
        View,
        {
          key: 'error',
          accessible: true,
          accessibilityRole: 'alert',
          accessibilityLiveRegion: 'polite',
        } as ViewProps,
        renderTextContent(error, {
          className: errorClassName,
          style: [feedbackTextStyle, { color: theme.semantic.colorDanger }, styles?.error],
        }),
      )
    : null
  const resolvedLabelColumnWidth = isAutoLabelWidth
    ? measuredLabelWidth
    : (labelWidth ?? fallbackLabelWidth)
  const feedbackMarginLeft =
    layout === 'horizontal' && (hasLabel || required)
      ? resolvedLabelColumnWidth + FIELD_LABEL_GAP
      : 0
  const feedbackNode =
    hasHelp || hasError
      ? createElement(
          View,
          {
            key: 'feedback',
            className: feedbackClassName,
            testID: testID ? `${testID}-feedback` : undefined,
            style: [
              { marginTop: FIELD_FEEDBACK_GAP, gap: 2, marginLeft: feedbackMarginLeft },
              styles?.feedback,
            ],
          } as ViewProps & { className?: string },
          helpNode,
          errorNode,
        )
      : null

  const rowNode = createElement(
    View,
    {
      className: rowClassName,
      testID: testID ? `${testID}-row` : undefined,
      style: [
        {
          flexDirection: layout === 'horizontal' ? 'row' : 'column',
          alignItems: layout === 'horizontal' ? (isMultiline ? 'flex-start' : 'center') : 'stretch',
        },
        styles?.row,
      ],
    } as ViewProps & { className?: string },
    labelNode,
    controlGroupNode,
  )

  const rootBaseStyle: ViewStyle = {
    minHeight: cellMinHeight,
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: theme.semantic.colorSurface,
    paddingHorizontal,
    paddingVertical,
    opacity: isDisabled ? 0.4 : 1,
  }
  const dividerNode = bordered
    ? createElement(View, {
        key: 'divider',
        accessible: false,
        pointerEvents: 'none',
        className: dividerClassName,
        testID: testID ? `${testID}-divider` : undefined,
        style: [
          {
            position: 'absolute',
            bottom: 0,
            left: paddingHorizontal,
            right: paddingHorizontal,
            height: StyleSheet.hairlineWidth,
            backgroundColor: theme.semantic.colorBorder,
          },
          styles?.divider,
        ],
      } as ViewProps & { className?: string })
    : null
  const rootProps = {
    ...viewProps,
    ref,
    testID,
    className: rootClassName,
    style: [rootBaseStyle, styles?.root, style],
  }

  if (onPress) {
    const handlePress = () => {
      if (isDisabled) return
      onPress()
    }
    return createElement(
      Pressable,
      {
        ...rootProps,
        accessible: viewProps.accessible ?? true,
        accessibilityRole: accessibilityRole ?? 'button',
        accessibilityState: { ...accessibilityState, disabled: isDisabled },
        disabled: isDisabled,
        onPress: handlePress,
      } as PressableProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
      rowNode,
      feedbackNode,
      dividerNode,
    )
  }

  return createElement(
    View,
    {
      ...rootProps,
      accessible: viewProps.accessible,
      accessibilityRole,
      accessibilityState,
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    rowNode,
    feedbackNode,
    dividerNode,
  )
})

Field.displayName = 'Field'
