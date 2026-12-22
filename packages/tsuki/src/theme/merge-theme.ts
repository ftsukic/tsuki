import { Platform } from 'react-native'
import { getDefaultTheme } from './defaults'
import { mergeMotionConfig } from '../motion/config'
import type { ResolvedTheme, ThemeConfig, ThemeTypographyConfig } from './types'

function resolvePlatformValue<T>(
  value: ThemeTypographyConfig['fontScale'] | ThemeTypographyConfig['fontFamily'],
  fallback: T,
): T {
  if (value === undefined) return fallback
  if (typeof value !== 'object' || value === null) return value as T
  const platform = Platform.OS
  const resolved =
    (value as Record<string, unknown>)[platform] ?? (value as Record<string, unknown>).default
  return (resolved ?? fallback) as T
}

const componentNames = [
  'Avatar',
  'Button',
  'Card',
  'Cell',
  'Checkbox',
  'Divider',
  'Navbar',
  'Dialog',
  'ActionSheet',
  'Loading',
  'Popup',
  'Radio',
  'Switch',
  'Toast',
  'Message',
  'Input',
  'Surface',
  'Text',
  'SearchBar',
  'Segmented',
  'Picker',
  'Tag',
  'Tabs',
  'Dropdown',
  'Empty',
  'Badge',
  'Tooltip',
  'Calendar',
  'Watermark',
  'Progress',
  'NoticeBar',
  'Notify',
  'BottomBar',
  'ActionBar',
  'Skeleton',
  'Collapse',
  'Grid',
  'Swipe',
  'Slider',
  'FloatingPanel',
  'Field',
  'PickerGroup',
  'SwipeCell',
] as const
const fixedChromeTypographyComponents = new Set(['Avatar', 'Badge', 'Navbar', 'BottomBar'])
const explicitFontTokens = new WeakMap<ResolvedTheme, Map<string, Set<string>>>()

export function mergeTheme(parent: ResolvedTheme, override?: ThemeConfig): ResolvedTheme {
  const base = override?.inherit === false ? getDefaultTheme(parent.scheme) : parent
  const requestedFontScale = resolvePlatformValue(
    override?.typography?.fontScale,
    base.typography.fontScale,
  )
  const fontScale =
    typeof requestedFontScale === 'number' &&
    Number.isFinite(requestedFontScale) &&
    requestedFontScale > 0
      ? requestedFontScale
      : base.typography.fontScale
  const fontFamily = resolvePlatformValue(
    override?.typography?.fontFamily,
    base.typography.fontFamily,
  )
  const allowFontScaling =
    override?.typography?.allowFontScaling ?? base.typography.allowFontScaling
  const defaultComponents = getDefaultTheme(parent.scheme).components
  const components = {} as ResolvedTheme['components']
  const nextExplicit = new Map<string, Set<string>>()

  for (const name of componentNames) {
    const componentFontScale = fixedChromeTypographyComponents.has(name) ? 1 : fontScale
    const current = base.components[name] as unknown as Record<string, unknown>
    const ownOverride = override?.components?.[name] as Record<string, unknown> | undefined
    const preserved = new Set(explicitFontTokens.get(base)?.get(name) ?? [])
    for (const token of Object.keys(ownOverride ?? {})) {
      if (/fontSize/i.test(token) || /lineHeight$/i.test(token) || token === 'textSize')
        preserved.add(token)
    }
    if (name === 'Avatar' && ownOverride?.fontScale !== undefined) preserved.add('fontScale')
    nextExplicit.set(name, preserved)
    const scaled: Record<string, unknown> = {}
    for (const [token, value] of Object.entries(current)) {
      const isTypography =
        typeof value === 'number' &&
        (/fontSize/i.test(token) || /lineHeight$/i.test(token) || token === 'textSize')
      const defaultValue = (defaultComponents[name] as unknown as Record<string, unknown>)[token]
      scaled[token] =
        isTypography && !preserved.has(token) && typeof defaultValue === 'number'
          ? Math.round(defaultValue * componentFontScale * 10) / 10
          : value
    }
    Object.assign(scaled, ownOverride)
    if (name === 'Avatar' && !preserved.has('fontScale')) scaled.fontScale = componentFontScale
    ;(components as Record<string, unknown>)[name] = scaled
  }

  const result: ResolvedTheme = {
    scheme: parent.scheme,
    typography: {
      fontScale,
      fontFamily,
      ...(allowFontScaling === undefined ? {} : { allowFontScaling }),
    },
    singleLineTextInput: override?.singleLineTextInput ?? base.singleLineTextInput,
    motion: mergeMotionConfig(base.motion, override?.motion),
    semantic: { ...base.semantic, ...override?.semantic },
    components,
  }
  explicitFontTokens.set(result, nextExplicit)
  return result
}
