import type { TextStyle, ViewStyle } from 'react-native'
import type { ResolvedTheme } from '../theme'
import type { SwipeCellActionColor } from './types'

export interface SwipeCellTokens {
  backgroundColor: string
  actionBackgroundColor: string
  actionDefaultBackgroundColor: string
  actionPrimaryBackgroundColor: string
  actionSuccessBackgroundColor: string
  actionWarningBackgroundColor: string
  actionDangerBackgroundColor: string
  actionTextColor: string
  actionHeight: number
  actionMinWidth: number
  actionPaddingHorizontal: number
  actionFontSize: number
  actionLineHeight: number
}

export interface SwipeCellResolvedStyles {
  root: ViewStyle
  actions: ViewStyle
  actionSlot: ViewStyle
  content: ViewStyle
  action: ViewStyle
  actionLabel: TextStyle
}

export function getSwipeCellTokens(theme: ResolvedTheme): SwipeCellTokens {
  const { semantic, components } = theme

  return {
    backgroundColor: semantic.colorSurface,
    actionBackgroundColor: semantic.colorDanger,
    actionDefaultBackgroundColor: semantic.colorFillStrong,
    actionPrimaryBackgroundColor: semantic.colorPrimary,
    actionSuccessBackgroundColor: semantic.colorSuccess,
    actionWarningBackgroundColor: semantic.colorWarning,
    actionDangerBackgroundColor: semantic.colorDanger,
    actionTextColor: semantic.colorPrimaryForeground,
    actionHeight: components.Cell.minHeight,
    actionMinWidth: 72,
    actionPaddingHorizontal: components.Surface.padding,
    actionFontSize: components.Cell.fontSize,
    actionLineHeight: components.Cell.lineHeight,
  }
}

export function getSwipeCellActionBackgroundColor(
  tokens: SwipeCellTokens,
  color: SwipeCellActionColor | undefined,
) {
  switch (color) {
    case 'primary':
      return tokens.actionPrimaryBackgroundColor
    case 'success':
      return tokens.actionSuccessBackgroundColor
    case 'warning':
      return tokens.actionWarningBackgroundColor
    case 'danger':
      return tokens.actionDangerBackgroundColor
    case 'default':
      return tokens.actionDefaultBackgroundColor
    default:
      return tokens.actionBackgroundColor
  }
}

export function getSwipeCellStyles(tokens: SwipeCellTokens): SwipeCellResolvedStyles {
  return {
    root: {
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: tokens.backgroundColor,
    },
    actions: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    actionSlot: {
      flexDirection: 'row',
      alignSelf: 'stretch',
    },
    content: {
      backgroundColor: tokens.backgroundColor,
    },
    action: {
      minHeight: tokens.actionHeight,
      minWidth: tokens.actionMinWidth,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: tokens.actionPaddingHorizontal,
    },
    actionLabel: {
      color: tokens.actionTextColor,
      fontSize: tokens.actionFontSize,
      lineHeight: tokens.actionLineHeight,
      textAlign: 'center',
    },
  }
}
