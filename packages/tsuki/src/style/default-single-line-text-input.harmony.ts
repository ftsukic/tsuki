import { TextInput } from 'react-native'
import type { SingleLineTextInputAdapter } from '../theme/types'

export function getDefaultSingleLineTextInputAdapter(): SingleLineTextInputAdapter {
  return { Component: TextInput, mode: 'rn-text-input' }
}
