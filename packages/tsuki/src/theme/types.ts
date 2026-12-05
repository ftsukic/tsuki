import type { ReactNode } from 'react'

export type ThemeScheme = 'light' | 'dark'

export interface MotionConfig {
  enabled?: boolean
  reducedMotion?: 'system' | 'always' | 'never'
  durationScale?: number
}

export type ResolvedMotionConfig = Required<MotionConfig>

export interface SemanticTokens {
  colorPrimary: string
  colorPrimaryForeground: string
  colorSuccess: string
  colorWarning: string
  colorDanger: string
  colorForeground: string
  colorMuted: string
  colorBackground: string
  colorSurface: string
  colorSurfaceElevated: string
  colorFill: string
  colorFillStrong: string
  colorBorder: string
  colorOverlay: string
}

export interface ButtonThemeTokens {
  borderRadius: number
  height: number
  disabledOpacity: number
}

export interface InputThemeTokens {
  borderRadius: number
  height: number
  disabledOpacity: number
}

export interface DividerThemeTokens {
  thickness: number
}

export interface NavbarThemeTokens {
  height: number
  horizontalPadding: number
  titleFontSize: number
  subtitleFontSize: number
  actionFontSize: number
  iconSize: number
}

export interface SurfaceThemeTokens {
  borderRadius: number
  padding: number
  borderWidth: number
}

export interface CardThemeTokens {
  borderRadius: number
  padding: number
  headerPadding: number
  bodyPadding: number
  footerPadding: number
  gap: number
}

export interface CellThemeTokens {
  paddingHorizontal: number
  paddingVertical: number
  largePaddingVertical: number
  minHeight: number
  largeMinHeight: number
  fontSize: number
  largeFontSize: number
  descriptionFontSize: number
  lineHeight: number
  descriptionLineHeight: number
  iconSize: number
  gap: number
  verticalGap: number
  titleExtraGap: number
  valueExtraGap: number
  dividerWidth: number
  groupTitlePaddingHorizontal: number
  groupTitlePaddingVertical: number
  groupInsetMarginHorizontal: number
  groupRadius: number
  disabledOpacity: number
}

export interface DialogThemeTokens {
  width: number
  borderRadius: number
  backgroundColor: string
  overlayColor: string
  titleFontSize: number
  messageFontSize: number
  contentPadding: number
  buttonHeight: number
  animationDuration: number
}

export interface ActionSheetThemeTokens {
  backgroundColor: string
  borderRadius: number
  itemMinHeight: number
  cancelGap: number
  animationDuration: number
}

export interface PopupThemeTokens {
  backgroundColor: string
  overlayColor: string
  borderRadius: number
  animationDuration: number
}

export interface LoadingThemeTokens {
  size: number
  textSize: number
  gap: number
  duration: number
}

export interface AvatarThemeTokens {
  sizeUltraSmall: number
  sizeSmall: number
  sizeMedium: number
  sizeLarge: number
  sizeHuge: number
  borderRadius: number
  groupOverlap: number
  groupBorderWidth: number
}

export interface ToastThemeTokens {
  backgroundColor: string
  textColor: string
  borderRadius: number
  animationDuration: number
  duration: number
}

export interface SwitchThemeTokens {
  width: number
  height: number
  thumbInset: number
  inactiveColor: string
  thumbColor: string
  disabledOpacity: number
  animationDuration: number
}

export interface CheckboxThemeTokens {
  size: number
  borderRadius: number
  gap: number
  groupGap: number
  disabledOpacity: number
  animationDuration: number
}

export interface RadioThemeTokens {
  size: number
  dotSize: number
  borderRadius: number
  gap: number
  groupGap: number
  disabledOpacity: number
  animationDuration: number
}

export interface ThemeConfig {
  semantic?: Partial<SemanticTokens>
  motion?: MotionConfig
  components?: {
    Avatar?: Partial<AvatarThemeTokens>
    Button?: Partial<ButtonThemeTokens>
    Card?: Partial<CardThemeTokens>
    Cell?: Partial<CellThemeTokens>
    Checkbox?: Partial<CheckboxThemeTokens>
    Divider?: Partial<DividerThemeTokens>
    Navbar?: Partial<NavbarThemeTokens>
    Dialog?: Partial<DialogThemeTokens>
    ActionSheet?: Partial<ActionSheetThemeTokens>
    Loading?: Partial<LoadingThemeTokens>
    Popup?: Partial<PopupThemeTokens>
    Radio?: Partial<RadioThemeTokens>
    Switch?: Partial<SwitchThemeTokens>
    Toast?: Partial<ToastThemeTokens>
    Input?: Partial<InputThemeTokens>
    Surface?: Partial<SurfaceThemeTokens>
  }
  inherit?: boolean
}

export interface ResolvedTheme {
  scheme: ThemeScheme
  semantic: SemanticTokens
  motion: ResolvedMotionConfig
  components: {
    Avatar: AvatarThemeTokens
    Button: ButtonThemeTokens
    Card: CardThemeTokens
    Cell: CellThemeTokens
    Checkbox: CheckboxThemeTokens
    Divider: DividerThemeTokens
    Navbar: NavbarThemeTokens
    Dialog: DialogThemeTokens
    ActionSheet: ActionSheetThemeTokens
    Loading: LoadingThemeTokens
    Popup: PopupThemeTokens
    Radio: RadioThemeTokens
    Switch: SwitchThemeTokens
    Toast: ToastThemeTokens
    Input: InputThemeTokens
    Surface: SurfaceThemeTokens
  }
}

export type ThemeVariables = Record<`--tsuki-${string}`, string>

export type ThemeScopeKind = 'root' | 'scope' | 'overlay'

export interface ThemeScopeRenderProps {
  theme: ResolvedTheme
  variables: ThemeVariables
  kind: ThemeScopeKind
  children: ReactNode
}

export type ThemeScopeRenderer = (props: ThemeScopeRenderProps) => ReactNode
