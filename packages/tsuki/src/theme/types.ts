import type { ComponentType, ForwardRefExoticComponent, ReactNode } from 'react'
import type { TextInputProps } from 'react-native'
import type { ButtonPressFeedback } from '../button/types'
import type { LoadingType } from '../loading/types'

export type ThemeScheme = 'light' | 'dark'

export interface MotionConfig {
  enabled?: boolean
  reducedMotion?: 'system' | 'always' | 'never'
  durationScale?: number
}

export type ResolvedMotionConfig = Required<MotionConfig>

export type PlatformValue<T> =
  T | Partial<Record<'ios' | 'android' | 'web' | 'harmony' | 'default', T>>
export interface ThemeTypographyConfig {
  fontScale?: PlatformValue<number>
  fontFamily?: PlatformValue<string>
  allowFontScaling?: boolean
}

export interface SingleLineTextInputAdapter {
  Component: ComponentType<TextInputProps> | ForwardRefExoticComponent<TextInputProps>
  mode?: 'native-single-line' | 'rn-text-input'
}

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
  contentFontSizeSmall: number
  contentFontSize: number
  contentFontSizeLarge: number
  /** Optional interaction default; undefined keeps the variant-specific behavior. */
  pressFeedback?: ButtonPressFeedback
  loadingType?: LoadingType
  loadingSize?: number
}

export interface InputThemeTokens {
  borderRadius: number
  height: number
  disabledOpacity: number
  fontSize: number
  countFontSize: number
}

export interface TextThemeTokens {
  bodyFontSize: number
  bodySmFontSize: number
  labelFontSize: number
  captionFontSize: number
  titleFontSize: number
  headingFontSize: number
}
export interface SearchBarThemeTokens {
  fontSize: number
  cancelFontSize: number
  clearIcon?: ReactNode
}
export interface SegmentedThemeTokens {
  indicatorBackgroundColor: string
  smallFontSize: number
  fontSize: number
  largeFontSize: number
}
export interface PickerThemeTokens {
  itemFontSize: number
  toolbarFontSize: number
}
export interface TagThemeTokens {
  fontSizeSmall: number
  fontSize: number
  fontSizeLarge: number
}
export interface TabsThemeTokens {
  activeBackgroundColor: string
  fontSize: number
  badgeFontSize: number
}
export interface DropdownThemeTokens {
  labelFontSize: number
  descriptionFontSize: number
  emptyFontSize: number
}
export interface EmptyThemeTokens {
  titleFontSize: number
  descriptionFontSize: number
}
export interface BadgeThemeTokens {
  fontSize: number
}
export interface TooltipThemeTokens {
  fontSize: number
}
export interface CalendarThemeTokens {
  headingFontSize: number
  weekdayFontSize: number
  dayFontSize: number
  navigationFontSize: number
}

export interface WatermarkThemeTokens {
  width: number
  height: number
  gapX: number
  gapY: number
  rotate: number
  opacity: number
  zIndex: number
  color: string
  fontSize: number
  lineHeight: number
}

export interface ProgressThemeTokens {
  height: number
  circleSize: number
  circleStrokeWidth: number
  pivotFontSize: number
  pivotLineHeight: number
  animationDuration: number
}

export interface NoticeBarThemeTokens {
  minHeight: number
  paddingHorizontal: number
  paddingVertical: number
  fontSize: number
  lineHeight: number
  iconSize: number
}

export interface NotifyThemeTokens {
  paddingHorizontal: number
  paddingVertical: number
  fontSize: number
  lineHeight: number
  duration: number
  animationDuration: number
}

export interface BottomBarThemeTokens {
  height: number
  paddingHorizontal: number
  labelFontSize: number
  labelLineHeight: number
  iconSize: number
}

export interface ActionBarThemeTokens {
  backgroundColor: string
  borderColor: string
  paddingHorizontal: number
  paddingTop: number
  paddingBottom: number
  gap: number
}

export interface SkeletonThemeTokens {
  avatarSize: number
  rowHeight: number
  rowGap: number
  titleHeight: number
  borderRadius: number
  animationDuration: number
}

export interface CollapseThemeTokens {
  headerMinHeight: number
  paddingHorizontal: number
  paddingVertical: number
  titleFontSize: number
  titleLineHeight: number
  contentFontSize: number
  contentLineHeight: number
  iconSize: number
  animationDuration: number
}

export interface GridThemeTokens {
  paddingHorizontal: number
  paddingVertical: number
  iconSize: number
  fontSize: number
  lineHeight: number
  gap: number
  borderRadius: number
}

export interface SwipeThemeTokens {
  duration: number
  indicatorSize: number
  indicatorActiveWidth: number
  indicatorGap: number
  indicatorOffset: number
}

export interface SliderThemeTokens {
  railHeight: number
  thumbSize: number
  touchHeight: number
  markSize: number
  markFontSize: number
  markLineHeight: number
}

export interface FloatingPanelThemeTokens {
  borderRadius: number
  headerHeight: number
  barWidth: number
  barHeight: number
  animationDuration: number
}

export interface FieldThemeTokens {
  labelWidth: number
  paddingHorizontal: number
  paddingVertical: number
  labelFontSize: number
  labelLineHeight: number
  feedbackFontSize: number
  feedbackLineHeight: number
}

export interface PickerGroupThemeTokens {
  toolbarHeight: number
  tabHeight: number
  titleFontSize: number
  actionFontSize: number
  tabFontSize: number
}

export interface SwipeCellThemeTokens {
  actionMinWidth: number
  actionPaddingHorizontal: number
  actionFontSize: number
  actionLineHeight: number
  animationDuration: number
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
  buttonBorderRadius: number
  cancelButtonColor: string
  cancelButtonTextColor: string
  cancelButtonBorderColor: string
  cancelButtonBorderWidth: number
  confirmButtonColor: string
  footerGap: number
  footerPadding: number
}

export interface ActionSheetThemeTokens {
  backgroundColor: string
  borderRadius: number
  itemMinHeight: number
  cancelGap: number
  animationDuration: number
  titleFontSize: number
  descriptionFontSize: number
  actionFontSize: number
  contentFontSize: number
  loadingSize: number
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
  fontScale: number
}

export interface ToastThemeTokens {
  backgroundColor: string
  textColor: string
  borderRadius: number
  animationDuration: number
  duration: number
  fontSize: number
}

export interface MessageThemeTokens {
  infoBackgroundColor: string
  infoColor: string
  successBackgroundColor: string
  successColor: string
  warningBackgroundColor: string
  warningColor: string
  errorBackgroundColor: string
  errorColor: string
  loadingBackgroundColor: string
  loadingColor: string
  borderRadius: number
  fontSize: number
  topOffset: number
  duration: number
  animationDuration: number
  loadingSize: number
}

export interface SwitchThemeTokens {
  width: number
  height: number
  thumbInset: number
  inactiveColor: string
  thumbColor: string
  inactiveThumbColor: string
  loadingColor: string
  loadingSize?: number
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
  typography?: ThemeTypographyConfig
  singleLineTextInput?: SingleLineTextInputAdapter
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
    Message?: Partial<MessageThemeTokens>
    Input?: Partial<InputThemeTokens>
    Surface?: Partial<SurfaceThemeTokens>
    Text?: Partial<TextThemeTokens>
    SearchBar?: Partial<SearchBarThemeTokens>
    Segmented?: Partial<SegmentedThemeTokens>
    Picker?: Partial<PickerThemeTokens>
    Tag?: Partial<TagThemeTokens>
    Tabs?: Partial<TabsThemeTokens>
    Dropdown?: Partial<DropdownThemeTokens>
    Empty?: Partial<EmptyThemeTokens>
    Badge?: Partial<BadgeThemeTokens>
    Tooltip?: Partial<TooltipThemeTokens>
    Calendar?: Partial<CalendarThemeTokens>
    Watermark?: Partial<WatermarkThemeTokens>
    Progress?: Partial<ProgressThemeTokens>
    NoticeBar?: Partial<NoticeBarThemeTokens>
    Notify?: Partial<NotifyThemeTokens>
    BottomBar?: Partial<BottomBarThemeTokens>
    ActionBar?: Partial<ActionBarThemeTokens>
    Skeleton?: Partial<SkeletonThemeTokens>
    Collapse?: Partial<CollapseThemeTokens>
    Grid?: Partial<GridThemeTokens>
    Swipe?: Partial<SwipeThemeTokens>
    Slider?: Partial<SliderThemeTokens>
    FloatingPanel?: Partial<FloatingPanelThemeTokens>
    Field?: Partial<FieldThemeTokens>
    PickerGroup?: Partial<PickerGroupThemeTokens>
    SwipeCell?: Partial<SwipeCellThemeTokens>
  }
  inherit?: boolean
}

export interface ResolvedTheme {
  scheme: ThemeScheme
  typography: { fontScale: number; fontFamily?: string; allowFontScaling?: boolean }
  singleLineTextInput?: SingleLineTextInputAdapter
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
    Message: MessageThemeTokens
    Input: InputThemeTokens
    Surface: SurfaceThemeTokens
    Text: TextThemeTokens
    SearchBar: SearchBarThemeTokens
    Segmented: SegmentedThemeTokens
    Picker: PickerThemeTokens
    Tag: TagThemeTokens
    Tabs: TabsThemeTokens
    Dropdown: DropdownThemeTokens
    Empty: EmptyThemeTokens
    Badge: BadgeThemeTokens
    Tooltip: TooltipThemeTokens
    Calendar: CalendarThemeTokens
    Watermark: WatermarkThemeTokens
    Progress: ProgressThemeTokens
    NoticeBar: NoticeBarThemeTokens
    Notify: NotifyThemeTokens
    BottomBar: BottomBarThemeTokens
    ActionBar: ActionBarThemeTokens
    Skeleton: SkeletonThemeTokens
    Collapse: CollapseThemeTokens
    Grid: GridThemeTokens
    Swipe: SwipeThemeTokens
    Slider: SliderThemeTokens
    FloatingPanel: FloatingPanelThemeTokens
    Field: FieldThemeTokens
    PickerGroup: PickerGroupThemeTokens
    SwipeCell: SwipeCellThemeTokens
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
