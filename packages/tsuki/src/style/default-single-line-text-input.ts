import type { ComponentType, ForwardRefExoticComponent } from 'react'
import { Platform, TextInput } from 'react-native'
import type { TextInputProps } from 'react-native'
import { isHarmony } from './harmony/is-harmony'
import type { SingleLineTextInputAdapter } from '../theme/types'

type ImeTextInputModule = {
  TextInput?: ComponentType<TextInputProps> | ForwardRefExoticComponent<TextInputProps>
  default?: ComponentType<TextInputProps> | ForwardRefExoticComponent<TextInputProps>
}

/** Resolves the optional IME-aware TextInput without making it a runtime requirement. */
export function getDefaultSingleLineTextInputAdapter(): SingleLineTextInputAdapter {
  if (isHarmony()) return { Component: TextInput, mode: 'rn-text-input' }

  try {
    // eslint-disable-next-line ts/no-require-imports -- this optional peer must be caught when absent
    const imeModule = require('react-native-ime-text-input') as ImeTextInputModule
    const ImeTextInput = imeModule.TextInput ?? imeModule.default
    if (ImeTextInput) {
      return {
        Component: ImeTextInput,
        mode: Platform.OS === 'ios' ? 'native-single-line' : 'rn-text-input',
      }
    }
  } catch {
    // The native package is an optional peer, so hosts without it use RN's input.
  }

  return { Component: TextInput, mode: 'rn-text-input' }
}
