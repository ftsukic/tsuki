import type { TextStyle, ViewStyle } from 'react-native'
import type { ResolvedTheme } from '../theme/types'
import type { SearchBarShape } from './types'

export interface SearchBarResolvedStyles {
  container: ViewStyle
  content: ViewStyle
  input: TextStyle
  prefix: ViewStyle
  suffix: ViewStyle
  clear: ViewStyle
  cancel: ViewStyle
  cancelText: TextStyle
}

export function getSearchBarStyles(
  theme: ResolvedTheme,
  shape: SearchBarShape,
  disabled: boolean,
): SearchBarResolvedStyles {
  const input = theme.components.Input

  return {
    container: {
      height: 36,
      borderRadius: shape === 'round' ? 18 : input.borderRadius,
      backgroundColor: theme.semantic.colorFill,
      opacity: disabled ? input.disabledOpacity : 1,
    },
    content: {
      flex: 1,
      minWidth: 0,
    },
    input: {
      color: theme.semantic.colorForeground,
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.components.SearchBar.fontSize,
    },
    prefix: {
      marginRight: 8,
    },
    suffix: {
      marginLeft: 8,
    },
    clear: {
      minWidth: 28,
      minHeight: 28,
      marginLeft: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancel: {
      marginLeft: 12,
      paddingHorizontal: 4,
      paddingVertical: 8,
      justifyContent: 'center',
    },
    cancelText: {
      color: disabled ? theme.semantic.colorMuted : theme.semantic.colorPrimary,
      fontSize: theme.components.SearchBar.cancelFontSize,
    },
  }
}
