import type { TextStyle, ViewStyle } from 'react-native'
import { HARMONY_CLASS_MAP } from './class-map.generated'
import type { HarmonyStyleEntry } from './class-map.generated'

export interface HarmonyClassNameStyles {
  view: ViewStyle
  text: TextStyle
}

const COLOR_PROPERTIES = ['backgroundColor', 'borderColor', 'color'] as const

/**
 * Fallback utilities used by tsuki components that the class-map generator
 * cannot emit yet (no preset value for `transparent`/`auto`, no `min-*`,
 * inset or arbitrary percentage support). Merged from the harmony component
 * batches; keep values in sync with the light theme defaults.
 */
const FALLBACK_CLASS_MAP: Record<string, HarmonyStyleEntry> = {
  'bg-transparent': { view: { backgroundColor: 'transparent' } },
  'h-auto': { view: { height: 'auto' } },
  'bottom-0': { view: { bottom: 0 } },
  'left-0': { view: { left: 0 } },
  'right-0': { view: { right: 0 } },
  'top-0': { view: { top: 0 } },
  'left-[20%]': { view: { left: '20%' } },
  'right-[20%]': { view: { right: '20%' } },
  'max-w-[40%]': { view: { maxWidth: '40%' } },
  'max-w-[50%]': { view: { maxWidth: '50%' } },
  'min-h-7': { view: { minHeight: 28 } },
  'min-h-11': { view: { minHeight: 44 } },
  'min-h-tsuki-input': { view: { minHeight: 44 } },
  'min-h-tsuki-cell-min-height': { view: { minHeight: 44 } },
  'min-h-tsuki-cell-large-min-height': { view: { minHeight: 56 } },
  'min-w-0': { view: { minWidth: 0 } },
  'min-w-7': { view: { minWidth: 28 } },
  // SearchBar passes `placeholderTextColor` explicitly; the variant has no
  // independent runtime style, so map it to an empty entry.
  'placeholder:text-tsuki-muted': {},
}

function parseHexColor(value: string): [number, number, number] | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value)
  if (!match) return undefined
  const hex = match[1]
  const expanded =
    hex.length === 3
      ? hex
          .split('')
          .map((character) => character + character)
          .join('')
      : hex
  return [
    Number.parseInt(expanded.slice(0, 2), 16),
    Number.parseInt(expanded.slice(2, 4), 16),
    Number.parseInt(expanded.slice(4, 6), 16),
  ]
}

function withColorAlpha(color: string, alpha: number): string {
  const rgb = parseHexColor(color)
  if (rgb) return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`

  const functional = /^rgba?\(\s*([^)]+)\)$/i.exec(color)
  if (functional) {
    const channels = functional[1].split(',').map((channel) => Number.parseFloat(channel.trim()))
    if (channels.length >= 3 && channels.slice(0, 3).every(Number.isFinite)) {
      return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${alpha})`
    }
  }

  return color
}

function applyStylesAlpha<Styles extends object>(styles: Styles, alpha: number): Styles {
  const nextStyles: Record<string, unknown> = { ...(styles as Record<string, unknown>) }
  for (const property of COLOR_PROPERTIES) {
    const value = nextStyles[property]
    if (typeof value === 'string') nextStyles[property] = withColorAlpha(value, alpha)
  }
  return nextStyles as Styles
}

function applyAlpha(entry: HarmonyStyleEntry, alpha: number): HarmonyStyleEntry {
  const result: HarmonyStyleEntry = {}
  if (entry.view) result.view = applyStylesAlpha(entry.view, alpha)
  if (entry.text) result.text = applyStylesAlpha(entry.text, alpha)
  return result
}

/**
 * Covers the small set of utility classes used by tsuki components that the
 * generated map intentionally does not include yet (directional borders,
 * min/max sizes, numeric leading and inset). Keep this list minimal and
 * replace entries with generated mappings once the generator supports them.
 */
function resolveFallbackClass(className: string): HarmonyStyleEntry | undefined {
  const inset = /^inset-(\d+(?:\.\d+)?)$/.exec(className)
  if (inset) return { view: { inset: Number(inset[1]) * 4 } }

  switch (className) {
    case 'border-t':
      return { view: { borderTopWidth: 1 } }
    case 'border-r':
      return { view: { borderRightWidth: 1 } }
    case 'border-b':
      return { view: { borderBottomWidth: 1 } }
    case 'border-l':
      return { view: { borderLeftWidth: 1 } }
    default:
      break
  }

  const minWidth = /^min-w-(.+)$/.exec(className)
  if (minWidth) {
    if (minWidth[1] === '0') return { view: { minWidth: 0 } }
    const width = HARMONY_CLASS_MAP[`w-${minWidth[1]}`]?.view?.width
    if (width !== undefined) return { view: { minWidth: width } }
  }

  const minHeight = /^min-h-(.+)$/.exec(className)
  if (minHeight) {
    if (minHeight[1] === '0') return { view: { minHeight: 0 } }
    const height = HARMONY_CLASS_MAP[`h-${minHeight[1]}`]?.view?.height
    if (height !== undefined) return { view: { minHeight: height } }
  }

  const maxWidthPercent = /^max-w-\[(\d+(?:\.\d+)?)%\]$/.exec(className)
  if (maxWidthPercent) {
    return { view: { maxWidth: `${maxWidthPercent[1]}%` as `${number}%` } }
  }

  const leading = /^leading-(\d+(?:\.\d+)?)$/.exec(className)
  if (leading) return { text: { lineHeight: Number(leading[1]) * 4 } }

  return undefined
}

function lookupClass(className: string): HarmonyStyleEntry | undefined {
  const exact = HARMONY_CLASS_MAP[className] ?? FALLBACK_CLASS_MAP[className]
  if (exact) return exact

  const fallback = resolveFallbackClass(className)
  if (fallback) return fallback

  const slash = className.lastIndexOf('/')
  if (slash <= 0) return undefined
  const ratio = Number(className.slice(slash + 1))
  if (!Number.isFinite(ratio) || ratio < 0 || ratio > 100) return undefined

  const base = HARMONY_CLASS_MAP[className.slice(0, slash)]
  return base ? applyAlpha(base, ratio / 100) : undefined
}

/**
 * Resolves the Tailwind classes used by tsuki components into React Native
 * styles for HarmonyOS, where NativeWind does not run.
 *
 * Color tokens are resolved at generation time to the light theme values from
 * `theme/defaults.ts`. Dark scheme and runtime theme overrides are a follow-up
 * for this minimal Harmony slice.
 */
export function resolveClassName(className?: string | null): HarmonyClassNameStyles {
  const resolved: HarmonyClassNameStyles = { view: {}, text: {} }
  if (!className) return resolved

  for (const token of className.split(/\s+/)) {
    if (!token) continue
    const entry = lookupClass(token)
    if (!entry) {
      console.warn(`[tsuki] Unsupported className on HarmonyOS: ${token}`)
      continue
    }
    if (entry.view) Object.assign(resolved.view, entry.view)
    if (entry.text) Object.assign(resolved.text, entry.text)
  }

  return resolved
}
