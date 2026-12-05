import { getDefaultTheme } from './defaults'
import { mergeMotionConfig } from '../motion/config'
import type { ResolvedTheme, ThemeConfig } from './types'

export function mergeTheme(parent: ResolvedTheme, override?: ThemeConfig): ResolvedTheme {
  const base = override?.inherit === false ? getDefaultTheme(parent.scheme) : parent

  return {
    scheme: parent.scheme,
    motion: mergeMotionConfig(base.motion, override?.motion),
    semantic: { ...base.semantic, ...override?.semantic },
    components: {
      Avatar: { ...base.components.Avatar, ...override?.components?.Avatar },
      Button: { ...base.components.Button, ...override?.components?.Button },
      Card: { ...base.components.Card, ...override?.components?.Card },
      Cell: { ...base.components.Cell, ...override?.components?.Cell },
      Checkbox: { ...base.components.Checkbox, ...override?.components?.Checkbox },
      Divider: { ...base.components.Divider, ...override?.components?.Divider },
      Navbar: { ...base.components.Navbar, ...override?.components?.Navbar },
      Dialog: { ...base.components.Dialog, ...override?.components?.Dialog },
      ActionSheet: { ...base.components.ActionSheet, ...override?.components?.ActionSheet },
      Loading: { ...base.components.Loading, ...override?.components?.Loading },
      Popup: { ...base.components.Popup, ...override?.components?.Popup },
      Radio: { ...base.components.Radio, ...override?.components?.Radio },
      Switch: { ...base.components.Switch, ...override?.components?.Switch },
      Toast: { ...base.components.Toast, ...override?.components?.Toast },
      Input: { ...base.components.Input, ...override?.components?.Input },
      Surface: { ...base.components.Surface, ...override?.components?.Surface },
    },
  }
}
