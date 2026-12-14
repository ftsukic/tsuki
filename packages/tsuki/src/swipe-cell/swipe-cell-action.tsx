import { forwardRef, useMemo } from 'react'
import type { ComponentRef } from 'react'
import { Pressable, Text } from 'react-native'
import { useTsukiTheme } from '../theme'
import { getSwipeCellActionBackgroundColor, getSwipeCellStyles, getSwipeCellTokens } from './style'
import type { SwipeCellActionProps } from './types'

export const SwipeCellAction = forwardRef<ComponentRef<typeof Pressable>, SwipeCellActionProps>(
  function SwipeCellAction(
    { children, color, backgroundColor, textColor, width, style, ...pressableProps },
    ref,
  ) {
    const theme = useTsukiTheme()
    const tokens = useMemo(() => getSwipeCellTokens(theme), [theme])
    const styles = useMemo(() => getSwipeCellStyles(tokens), [tokens])
    const content =
      typeof children === 'string' || typeof children === 'number' ? (
        <Text style={[styles.actionLabel, textColor ? { color: textColor } : null]}>
          {children}
        </Text>
      ) : (
        children
      )

    return (
      <Pressable
        ref={ref}
        {...pressableProps}
        disabled={pressableProps.disabled ?? false}
        style={(state) => [
          styles.action,
          {
            backgroundColor: backgroundColor ?? getSwipeCellActionBackgroundColor(tokens, color),
          },
          width !== undefined ? { width } : null,
          state.pressed ? { opacity: 0.85 } : null,
          typeof style === 'function' ? style(state) : style,
        ]}
      >
        {content}
      </Pressable>
    )
  },
)

SwipeCellAction.displayName = 'SwipeCellAction'
