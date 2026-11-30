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

export interface ToastThemeTokens {
  backgroundColor: string
  textColor: string
  borderRadius: number
  animationDuration: number
  duration: number
}

export interface ThemeConfig {
  semantic?: Partial<SemanticTokens>
  motion?: MotionConfig
  components?: {
    Button?: Partial<ButtonThemeTokens>
    Card?: Partial<CardThemeTokens>
    Cell?: Partial<CellThemeTokens>
    Divider?: Partial<DividerThemeTokens>
    Dialog?: Partial<DialogThemeTokens>
    ActionSheet?: Partial<ActionSheetThemeTokens>
    Loading?: Partial<LoadingThemeTokens>
    Popup?: Partial<PopupThemeTokens>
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
    Button: ButtonThemeTokens
    Card: CardThemeTokens
    Cell: CellThemeTokens
    Divider: DividerThemeTokens
    Dialog: DialogThemeTokens
    ActionSheet: ActionSheetThemeTokens
    Loading: LoadingThemeTokens
    Popup: PopupThemeTokens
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
