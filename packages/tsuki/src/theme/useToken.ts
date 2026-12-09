import { useMemo } from 'react'
import { useTsukiTheme } from './theme'
import type { ResolvedTheme } from './types'

/**
 * Legacy token shape kept for consumers that still read `{ token }` from
 * `useToken`. New code should use `useTsukiTheme()` and its semantic slots.
 *
 * @deprecated Use `useTsukiTheme()` instead. This adapter only exists to keep
 * the beta.1 consumer surface working during the compatibility window.
 */
export interface LegacyToken {
  colorPrimary: string
  colorPrimaryActive: string
  colorPrimaryForeground: string
  colorAccent: string
  colorSuccess: string
  colorWarning: string
  colorDanger: string
  colorError: string
  colorText: string
  colorTextBase: string
  colorTextSecondary: string
  colorTextTertiary: string
  colorTextQuaternary: string
  colorTextPlaceholder: string
  colorTextDisabled: string
  colorTextLightSolid: string
  colorBgContainer: string
  colorBgContainerDisabled: string
  colorBgLayout: string
  colorBgElevated: string
  colorBgMask: string
  colorOverlay: string
  colorBorder: string
  colorBorderSecondary: string
  colorDivider: string
  colorFill: string
  colorFillSecondary: string
  colorFillTertiary: string
  colorFillStrong: string
  colorIcon: string
  colorPressed: string
  pressedBackgroundColor: string
  pressedOverlayColor: string
  pressedOpacity: number
  controlHeight: number
  controlHeightLG: number
  controlInteractiveSize: number
  fontSizeXS: number
  fontSizeSM: number
  fontSize: number
  fontSizeLG: number
  fontSizeXL: number
  lineHeightXS: number
  lineHeightSM: number
  lineHeight: number
  lineHeightLG: number
  lineHeightXL: number
  borderRadius: number
  padding: number
  paddingXXS: number
  paddingXS: number
  paddingSM: number
  paddingLG: number
  paddingXL: number
  margin: number
  marginXXS: number
  marginXS: number
  marginSM: number
  marginLG: number
  marginXL: number
  lineWidth: number
  lineWidthBold: number
  motionDurationMid: number
  isDark: boolean
  [key: string]: string | number | boolean
}

/** @deprecated Use `useTsukiTheme()` and `ResolvedTheme` instead. */
export interface LegacyTokenValue {
  token: LegacyToken
}

function createLegacyToken(theme: ResolvedTheme): LegacyToken {
  const { semantic, components, scheme } = theme
  const { Cell, Input, Surface } = components
  const fontSize = Cell.fontSize
  const fontSizeLG = Cell.largeFontSize
  const controlHeight = Input.height

  return {
    colorPrimary: semantic.colorPrimary,
    colorPrimaryActive: semantic.colorPrimary,
    colorPrimaryForeground: semantic.colorPrimaryForeground,
    colorAccent: semantic.colorPrimary,
    colorSuccess: semantic.colorSuccess,
    colorWarning: semantic.colorWarning,
    colorDanger: semantic.colorDanger,
    colorError: semantic.colorDanger,
    colorText: semantic.colorForeground,
    colorTextBase: semantic.colorForeground,
    colorTextSecondary: semantic.colorMuted,
    colorTextTertiary: semantic.colorMuted,
    colorTextQuaternary: semantic.colorMuted,
    colorTextPlaceholder: semantic.colorMuted,
    colorTextDisabled: semantic.colorMuted,
    colorTextLightSolid: semantic.colorPrimaryForeground,
    colorBgContainer: semantic.colorSurface,
    colorBgContainerDisabled: semantic.colorFill,
    colorBgLayout: semantic.colorBackground,
    colorBgElevated: semantic.colorSurfaceElevated,
    colorBgMask: semantic.colorOverlay,
    colorOverlay: semantic.colorOverlay,
    colorBorder: semantic.colorBorder,
    colorBorderSecondary: semantic.colorFill,
    colorDivider: semantic.colorBorder,
    colorFill: semantic.colorFill,
    colorFillSecondary: semantic.colorFill,
    colorFillTertiary: semantic.colorFill,
    colorFillStrong: semantic.colorFillStrong,
    colorIcon: semantic.colorMuted,
    colorPressed: semantic.colorFillStrong,
    pressedBackgroundColor: semantic.colorFillStrong,
    pressedOverlayColor: semantic.colorFillStrong,
    pressedOpacity: 0.7,
    controlHeight,
    controlHeightLG: controlHeight,
    controlInteractiveSize: controlHeight,
    fontSizeXS: Math.max(1, fontSize - 4),
    fontSizeSM: Math.max(1, fontSize - 2),
    fontSize,
    fontSizeLG,
    fontSizeXL: fontSize + 4,
    lineHeightXS: Math.max(1, fontSize - 4) + 4,
    lineHeightSM: Math.max(1, fontSize - 2) + 6,
    lineHeight: Cell.lineHeight,
    lineHeightLG: fontSizeLG + 6,
    lineHeightXL: fontSize + 4 + 6,
    borderRadius: Surface.borderRadius,
    padding: Surface.padding,
    paddingXXS: 4,
    paddingXS: 8,
    paddingSM: 12,
    paddingLG: 24,
    paddingXL: 32,
    margin: Surface.padding,
    marginXXS: 4,
    marginXS: 8,
    marginSM: 12,
    marginLG: 24,
    marginXL: 32,
    lineWidth: 1,
    lineWidthBold: 2,
    motionDurationMid: theme.motion.durationScale * 240,
    isDark: scheme === 'dark',
  }
}

/**
 * @deprecated Use `useTsukiTheme()` instead. Returns the beta.1 `{ token }`
 * shape so older consumers keep working without changing their call sites.
 */
export function useToken(): LegacyTokenValue {
  const theme = useTsukiTheme()
  return useMemo(() => ({ token: createLegacyToken(theme) }), [theme])
}
