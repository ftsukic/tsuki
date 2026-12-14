import { StyleSheet } from 'react-native'
import type { ResolvedMotionConfig, ResolvedTheme, ThemeScheme } from './types'

export const DEFAULT_MOTION_CONFIG: ResolvedMotionConfig = {
  enabled: true,
  reducedMotion: 'system',
  durationScale: 1,
}

const surface = { borderRadius: 12, padding: 16, borderWidth: StyleSheet.hairlineWidth }
const cell = {
  paddingHorizontal: 16,
  paddingVertical: 10,
  largePaddingVertical: 14,
  minHeight: 44,
  largeMinHeight: 56,
  fontSize: 14,
  largeFontSize: 16,
  descriptionFontSize: 12,
  lineHeight: 22,
  descriptionLineHeight: 18,
  iconSize: 16,
  gap: 8,
  verticalGap: 6,
  titleExtraGap: 4,
  valueExtraGap: 4,
  dividerWidth: StyleSheet.hairlineWidth,
  groupTitlePaddingHorizontal: 16,
  groupTitlePaddingVertical: 10,
  groupInsetMarginHorizontal: 16,
  groupRadius: 12,
  disabledOpacity: 0.4,
}
const navbar = {
  height: 44,
  horizontalPadding: 16,
  titleFontSize: 16,
  subtitleFontSize: 12,
  actionFontSize: 14,
  iconSize: 16,
}
const card = {
  borderRadius: 12,
  padding: 16,
  headerPadding: 16,
  bodyPadding: 16,
  footerPadding: 16,
  gap: 0,
}
const dialog = {
  width: 320,
  borderRadius: 12,
  titleFontSize: 16,
  messageFontSize: 14,
  contentPadding: 20,
  buttonHeight: 48,
  overlayColor: 'rgba(0, 0, 0, 0.45)',
  animationDuration: 200,
}
const actionSheet = { borderRadius: 16, itemMinHeight: 52, cancelGap: 8, animationDuration: 240 }
const popup = {
  overlayColor: 'rgba(0, 0, 0, 0.45)',
  borderRadius: 16,
  animationDuration: 240,
}
const loading = { size: 24, textSize: 13, gap: 8, duration: 800 }
const avatar = {
  sizeUltraSmall: 20,
  sizeSmall: 28,
  sizeMedium: 36,
  sizeLarge: 44,
  sizeHuge: 56,
  borderRadius: 4,
  groupOverlap: 8,
  groupBorderWidth: 2,
}
const toast = {
  backgroundColor: '#111827',
  textColor: '#f9fafb',
  borderRadius: 12,
  animationDuration: 180,
  duration: 2000,
}
const switchBase = {
  width: 44,
  height: 24,
  thumbInset: 2,
  thumbColor: '#ffffff',
  disabledOpacity: 0.4,
  animationDuration: 180,
}
const checkbox = {
  size: 20,
  borderRadius: 6,
  gap: 8,
  groupGap: 12,
  disabledOpacity: 0.4,
  animationDuration: 160,
}
const radio = {
  size: 20,
  dotSize: 10,
  borderRadius: 6,
  gap: 8,
  groupGap: 12,
  disabledOpacity: 0.4,
  animationDuration: 160,
}

const THEMES: Record<ThemeScheme, ResolvedTheme> = {
  light: {
    scheme: 'light',
    motion: { ...DEFAULT_MOTION_CONFIG },
    semantic: {
      colorPrimary: '#165DFF',
      colorPrimaryForeground: '#ffffff',
      colorSuccess: '#00B42A',
      colorWarning: '#FF7D00',
      colorDanger: '#F53F3F',
      colorForeground: '#1D2129',
      colorMuted: '#4E5969',
      colorBackground: '#ffffff',
      colorSurface: '#F7F8FA',
      colorSurfaceElevated: '#ffffff',
      colorFill: '#F2F3F5',
      colorFillStrong: '#E5E6EB',
      colorBorder: '#E5E6EB',
      colorOverlay: 'rgba(0, 0, 0, 0.45)',
    },
    components: {
      Avatar: avatar,
      Button: { borderRadius: 8, height: 44, disabledOpacity: 0.4 },
      Card: card,
      Cell: cell,
      Checkbox: checkbox,
      Divider: { thickness: StyleSheet.hairlineWidth },
      Navbar: navbar,
      Dialog: { ...dialog, backgroundColor: '#ffffff' },
      ActionSheet: { ...actionSheet, backgroundColor: '#ffffff' },
      Loading: loading,
      Popup: { ...popup, backgroundColor: '#ffffff' },
      Radio: radio,
      Switch: { ...switchBase, inactiveColor: '#E5E6EB' },
      Toast: toast,
      Input: { borderRadius: 8, height: 44, disabledOpacity: 0.4 },
      Surface: surface,
    },
  },
  dark: {
    scheme: 'dark',
    motion: { ...DEFAULT_MOTION_CONFIG },
    semantic: {
      colorPrimary: '#3C7EFF',
      colorPrimaryForeground: '#ffffff',
      colorSuccess: '#27C346',
      colorWarning: '#FF9626',
      colorDanger: '#F76560',
      colorForeground: '#F2F3F5',
      colorMuted: '#A9AEB8',
      colorBackground: '#17171A',
      colorSurface: '#232324',
      colorSurfaceElevated: '#2E2E30',
      colorFill: '#2E2E30',
      colorFillStrong: '#3D3D40',
      colorBorder: '#3A3A3C',
      colorOverlay: 'rgba(0, 0, 0, 0.6)',
    },
    components: {
      Avatar: avatar,
      Button: { borderRadius: 8, height: 44, disabledOpacity: 0.4 },
      Card: card,
      Cell: cell,
      Checkbox: checkbox,
      Divider: { thickness: StyleSheet.hairlineWidth },
      Navbar: navbar,
      Dialog: { ...dialog, backgroundColor: '#2E2E30' },
      ActionSheet: { ...actionSheet, backgroundColor: '#2E2E30' },
      Loading: loading,
      Popup: { ...popup, backgroundColor: '#2E2E30' },
      Radio: radio,
      Switch: { ...switchBase, inactiveColor: '#3D3D40' },
      Toast: toast,
      Input: { borderRadius: 8, height: 44, disabledOpacity: 0.4 },
      Surface: surface,
    },
  },
}

export function getDefaultTheme(scheme: ThemeScheme): ResolvedTheme {
  const theme = THEMES[scheme] ?? THEMES.light
  return {
    scheme,
    motion: { ...theme.motion },
    semantic: { ...theme.semantic },
    components: {
      Avatar: { ...theme.components.Avatar },
      Button: { ...theme.components.Button },
      Card: { ...theme.components.Card },
      Cell: { ...theme.components.Cell },
      Checkbox: { ...theme.components.Checkbox },
      Divider: { ...theme.components.Divider },
      Navbar: { ...theme.components.Navbar },
      Dialog: { ...theme.components.Dialog },
      ActionSheet: { ...theme.components.ActionSheet },
      Loading: { ...theme.components.Loading },
      Popup: { ...theme.components.Popup },
      Radio: { ...theme.components.Radio },
      Switch: { ...theme.components.Switch },
      Toast: { ...theme.components.Toast },
      Input: { ...theme.components.Input },
      Surface: { ...theme.components.Surface },
    },
  }
}
