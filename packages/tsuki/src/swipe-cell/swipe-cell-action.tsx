import { forwardRef, useMemo } from 'react'
import type { ComponentRef } from 'react'
import { View } from 'react-native'
import type { Pressable } from 'react-native'
import { PressableRuntime } from '../pressable/pressable'
import { isHarmony } from '../style/harmony/is-harmony'
import { resolveClassName } from '../style/harmony/resolve-class-name'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme'
import { getSwipeCellActionBackgroundColor, getSwipeCellStyles, getSwipeCellTokens } from './style'
import type { SwipeCellActionProps } from './types'

export const SwipeCellAction = forwardRef<ComponentRef<typeof Pressable>, SwipeCellActionProps>(
  function SwipeCellAction(
    {
      children,
      icon,
      color,
      backgroundColor,
      textColor,
      width,
      className,
      classNames,
      style,
      styles,
      accessibilityRole,
      ...pressableProps
    }: SwipeCellActionProps,
    ref,
  ) {
    const theme = useTsukiTheme()
    const tokens = useMemo(() => getSwipeCellTokens(theme), [theme])
    const resolvedStyles = useMemo(() => getSwipeCellStyles(tokens), [tokens])
    const actionClassName = semanticClassName(classNames, 'action', undefined, className)
    const actionLabelClassName = semanticClassName(classNames, 'actionLabel')
    const labelStyle = [
      resolvedStyles.actionLabel,
      { fontFamily: theme.typography.fontFamily },
      styles?.actionLabel,
      textColor ? { color: textColor } : null,
    ]
    const label = renderTextContent(children, {
      className: actionLabelClassName || undefined,
      style: labelStyle,
    })
    const content =
      icon !== null && icon !== undefined && icon !== false ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {renderTextContent(icon, { style: labelStyle })}
          {label}
        </View>
      ) : (
        label
      )
    const resolvedStyle = [
      resolvedStyles.action,
      {
        backgroundColor: backgroundColor ?? getSwipeCellActionBackgroundColor(tokens, color),
      },
      width !== undefined ? { width } : null,
      styles?.action,
      typeof style === 'function' ? null : style,
    ]
    const actionStyle =
      typeof style === 'function'
        ? (state: { pressed: boolean }) => [...resolvedStyle, style(state)]
        : resolvedStyle
    const harmonyStyle = (state: { pressed: boolean }) => [
      resolveClassName(actionClassName).view,
      ...(typeof actionStyle === 'function' ? actionStyle(state) : actionStyle),
    ]

    return (
      <PressableRuntime
        ref={ref}
        accessibilityRole={accessibilityRole ?? 'button'}
        {...pressableProps}
        disabled={pressableProps.disabled ?? false}
        feedback={{ mode: 'overlay', color: 'rgba(0, 0, 0, 0.14)' }}
        {...(isHarmony()
          ? {
              style: harmonyStyle,
            }
          : {
              className: actionClassName || undefined,
              style: actionStyle,
            })}
      >
        {content}
      </PressableRuntime>
    )
  },
)

SwipeCellAction.displayName = 'SwipeCellAction'
