const fs = require('node:fs')
const path = require('node:path')

const packageRoot = path.resolve(__dirname, '..', 'packages', 'tsuki')
const sourceRoot = path.join(packageRoot, 'src')
const themeRoot = path.join(sourceRoot, 'theme')
const outputPath = path.join(sourceRoot, 'style', 'harmony', 'class-map.generated.ts')

const presetPath = path.join(themeRoot, 'nativewind-v4-preset.cjs')
const themeCssPath = path.join(themeRoot, 'theme.css')

const { theme } = require(presetPath)
const preset = theme.extend

function readThemeCssVariables() {
  const css = fs.readFileSync(themeCssPath, 'utf8')
  const lightBlock = css.split("[data-tsuki-scheme='dark']")[0]
  const variables = {}
  for (const match of lightBlock.matchAll(/(--tsuki-[\w-]+):\s*([^;]+);/g)) {
    variables[match[1]] = match[2].trim()
  }
  return variables
}

const cssVariables = readThemeCssVariables()

function resolvePresetValue(value) {
  const variable = /^var\((--tsuki-[\w-]+)\)$/.exec(value)
  if (!variable) return value
  const resolved = cssVariables[variable[1]]
  if (resolved === undefined) {
    throw new Error(`Missing CSS variable value for ${variable[1]}`)
  }
  return resolved
}

function resolveSection(section) {
  const entries = {}
  for (const [key, value] of Object.entries(section ?? {})) {
    entries[key] = resolvePresetValue(value)
  }
  return entries
}

function resolveNumber(value) {
  const match = /^(-?[\d.]+)px$/.exec(value)
  return match ? Number(match[1]) : undefined
}

const colorValues = resolveSection(preset.colors?.tsuki)
const spacingValues = resolveSection(preset.spacing)
const heightValues = resolveSection(preset.height)
const fontSizeValues = resolveSection(preset.fontSize)
const lineHeightValues = resolveSection(preset.lineHeight)
const radiusValues = resolveSection(preset.borderRadius)
const borderWidthValues = resolveSection(preset.borderWidth)
const opacityValues = resolveSection(preset.opacity)

const SPACING_PROPS = {
  p: 'padding',
  px: 'paddingHorizontal',
  py: 'paddingVertical',
  pt: 'paddingTop',
  pr: 'paddingRight',
  pb: 'paddingBottom',
  pl: 'paddingLeft',
  ps: 'paddingStart',
  pe: 'paddingEnd',
  m: 'margin',
  mx: 'marginHorizontal',
  my: 'marginVertical',
  mt: 'marginTop',
  mr: 'marginRight',
  mb: 'marginBottom',
  ml: 'marginLeft',
  ms: 'marginStart',
  me: 'marginEnd',
  gap: 'gap',
  'gap-x': 'columnGap',
  'gap-y': 'rowGap',
}

const SPACING_PREFIXES = Object.keys(SPACING_PROPS).sort(
  (left, right) => right.length - left.length,
)

const TAILWIND_FONT_SIZES = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
}

const TAILWIND_LINE_HEIGHTS = {
  none: 1,
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
}

const TAILWIND_RADII = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  '2xl': 16,
  '3xl': 24,
  full: 9999,
}

const TAILWIND_BORDER_WIDTHS = {
  0: 0,
  2: 2,
  4: 4,
  8: 8,
}

const TAILWIND_FONT_WEIGHTS = {
  thin: '100',
  extralight: '200',
  light: '300',
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
}

const LAYOUT_STYLES = {
  absolute: { position: 'absolute' },
  relative: { position: 'relative' },
  flex: { display: 'flex' },
  'flex-row': { flexDirection: 'row' },
  'flex-row-reverse': { flexDirection: 'row-reverse' },
  'flex-col': { flexDirection: 'column' },
  'flex-col-reverse': { flexDirection: 'column-reverse' },
  'flex-wrap': { flexWrap: 'wrap' },
  'flex-nowrap': { flexWrap: 'nowrap' },
  'flex-1': { flex: 1 },
  'flex-auto': { flex: 1 },
  'flex-none': { flex: 0 },
  grow: { flexGrow: 1 },
  'grow-0': { flexGrow: 0 },
  shrink: { flexShrink: 1 },
  'shrink-0': { flexShrink: 0 },
  'items-start': { alignItems: 'flex-start' },
  'items-center': { alignItems: 'center' },
  'items-end': { alignItems: 'flex-end' },
  'items-stretch': { alignItems: 'stretch' },
  'items-baseline': { alignItems: 'baseline' },
  'justify-start': { justifyContent: 'flex-start' },
  'justify-center': { justifyContent: 'center' },
  'justify-end': { justifyContent: 'flex-end' },
  'justify-between': { justifyContent: 'space-between' },
  'justify-around': { justifyContent: 'space-around' },
  'justify-evenly': { justifyContent: 'space-evenly' },
  'self-auto': { alignSelf: 'auto' },
  'self-start': { alignSelf: 'flex-start' },
  'self-center': { alignSelf: 'center' },
  'self-end': { alignSelf: 'flex-end' },
  'self-stretch': { alignSelf: 'stretch' },
  'overflow-hidden': { overflow: 'hidden' },
  'overflow-visible': { overflow: 'visible' },
  hidden: { display: 'none' },
}

const TEXT_ALIGN_STYLES = {
  'text-left': { textAlign: 'left' },
  'text-center': { textAlign: 'center' },
  'text-right': { textAlign: 'right' },
  'text-justify': { textAlign: 'justify' },
}

const SEED_CLASS_NAMES = [
  'absolute',
  'bg-tsuki-primary',
  'border',
  'border-tsuki-border',
  'flex-col',
  'flex-row',
  'gap-2',
  'gap-tsuki-loading-gap',
  'h-tsuki-loading',
  'items-center',
  'justify-center',
  'opacity-50',
  'p-4',
  'rounded-lg',
  'text-sm',
  'w-tsuki-loading',
]

const STANDARD_SPACING_TOKENS = [
  '0',
  '0.5',
  '1',
  '1.5',
  '2',
  '2.5',
  '3',
  '3.5',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '14',
  '16',
  '20',
  '24',
]

function resolveSpacingValue(token) {
  if (token === 'px') return 1
  if (Object.hasOwn(spacingValues, token)) return resolveNumber(spacingValues[token])
  if (Object.hasOwn(heightValues, token)) return resolveNumber(heightValues[token])
  const numeric = Number(token)
  if (Number.isFinite(numeric) && numeric >= 0) return numeric * 4
  return undefined
}

function resolveColor(token, property) {
  const name = token.startsWith('tsuki-') ? token.slice('tsuki-'.length) : token
  if (!Object.hasOwn(colorValues, name)) return undefined
  return { [property]: colorValues[name] }
}

function resolveClassNameEntry(className) {
  if (Object.hasOwn(LAYOUT_STYLES, className)) {
    return { view: { ...LAYOUT_STYLES[className] } }
  }
  if (Object.hasOwn(TEXT_ALIGN_STYLES, className)) {
    return { text: { ...TEXT_ALIGN_STYLES[className] } }
  }

  for (const [prefix, property] of [
    ['bg', 'backgroundColor'],
    ['text', 'color'],
    ['border', 'borderColor'],
  ]) {
    if (!className.startsWith(`${prefix}-`)) continue
    const color = resolveColor(className.slice(prefix.length + 1), property)
    if (color) return prefix === 'text' ? { text: color } : { view: color }
  }

  if (className.startsWith('font-')) {
    const weight = TAILWIND_FONT_WEIGHTS[className.slice(5)]
    if (weight) return { text: { fontWeight: weight } }
  }

  if (className.startsWith('text-')) {
    const token = className.slice(5)
    const size = TAILWIND_FONT_SIZES[token] ?? resolveNumber(fontSizeValues[token] ?? '')
    if (size !== undefined) return { text: { fontSize: size } }
  }

  if (className.startsWith('leading-')) {
    const token = className.slice(8)
    const height = TAILWIND_LINE_HEIGHTS[token] ?? resolveNumber(lineHeightValues[token] ?? '')
    if (height !== undefined) return { text: { lineHeight: height } }
  }

  if (className === 'rounded') return { view: { borderRadius: 4 } }
  if (className.startsWith('rounded-')) {
    const token = className.slice(8)
    const radius = TAILWIND_RADII[token] ?? resolveNumber(radiusValues[token] ?? '')
    if (radius !== undefined) return { view: { borderRadius: radius } }
  }

  if (className === 'border') return { view: { borderWidth: 1 } }
  if (className.startsWith('border-')) {
    const token = className.slice(7)
    const width =
      TAILWIND_BORDER_WIDTHS[token] ??
      (Object.hasOwn(borderWidthValues, token)
        ? resolveNumber(borderWidthValues[token])
        : undefined)
    if (width !== undefined) return { view: { borderWidth: width } }
  }

  if (className.startsWith('opacity-')) {
    const token = className.slice(8)
    const opacity = Object.hasOwn(opacityValues, token)
      ? Number(opacityValues[token])
      : Number(token) / 100
    if (Number.isFinite(opacity)) return { view: { opacity } }
  }

  for (const prefix of SPACING_PREFIXES) {
    if (!className.startsWith(`${prefix}-`)) continue
    const value = resolveSpacingValue(className.slice(prefix.length + 1))
    if (value !== undefined) return { view: { [SPACING_PROPS[prefix]]: value } }
  }

  for (const prefix of ['w', 'h']) {
    if (!className.startsWith(`${prefix}-`)) continue
    const token = className.slice(2)
    if (token === 'full') return { view: { [prefix === 'w' ? 'width' : 'height']: '100%' } }
    const value = resolveSpacingValue(token)
    if (value !== undefined) return { view: { [prefix === 'w' ? 'width' : 'height']: value } }
  }

  return undefined
}

function normalizeClassName(className) {
  const slash = className.lastIndexOf('/')
  if (slash <= 0) return className
  if (!/^\d+$/.test(className.slice(slash + 1))) return className
  const base = className.slice(0, slash)
  const entry = resolveClassNameEntry(base)
  if (!entry) return className
  const hasColor = Boolean(
    entry.view?.backgroundColor || entry.view?.borderColor || entry.text?.color,
  )
  return hasColor ? base : className
}

function collectSourceFiles(directory) {
  const files = []
  for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
    const itemPath = path.join(directory, item.name)
    if (item.isDirectory()) {
      if (
        item.name === '__tests__' ||
        item.name === '__fixtures__' ||
        item.name === 'node_modules'
      ) {
        continue
      }
      if (itemPath === path.join(sourceRoot, 'style', 'harmony')) continue
      files.push(...collectSourceFiles(itemPath))
      continue
    }
    if (!item.name.endsWith('.ts') && !item.name.endsWith('.tsx')) continue
    if (item.name.endsWith('.d.ts')) continue
    files.push(itemPath)
  }
  return files
}

function collectClassNamesFromSource() {
  const classNames = new Set(SEED_CLASS_NAMES)

  for (const prefix of Object.keys(SPACING_PROPS)) {
    for (const token of STANDARD_SPACING_TOKENS) classNames.add(`${prefix}-${token}`)
  }

  for (const prefix of ['w', 'h']) {
    for (const token of STANDARD_SPACING_TOKENS) classNames.add(`${prefix}-${token}`)
    for (const token of Object.keys(heightValues)) classNames.add(`${prefix}-${token}`)
    classNames.add(`${prefix}-full`)
  }

  for (const colorName of Object.keys(colorValues)) {
    classNames.add(`bg-tsuki-${colorName}`)
    classNames.add(`text-tsuki-${colorName}`)
    classNames.add(`border-tsuki-${colorName}`)
  }

  for (const token of Object.keys(TAILWIND_FONT_SIZES)) classNames.add(`text-${token}`)
  for (const token of Object.keys(fontSizeValues)) classNames.add(`text-${token}`)
  for (const token of Object.keys(TAILWIND_FONT_WEIGHTS)) classNames.add(`font-${token}`)
  for (const token of Object.keys(TAILWIND_LINE_HEIGHTS)) classNames.add(`leading-${token}`)
  for (const token of Object.keys(lineHeightValues)) classNames.add(`leading-${token}`)

  classNames.add('rounded')
  for (const token of Object.keys(TAILWIND_RADII)) classNames.add(`rounded-${token}`)
  for (const token of Object.keys(radiusValues)) classNames.add(`rounded-${token}`)

  classNames.add('border')
  for (const token of Object.keys(TAILWIND_BORDER_WIDTHS)) classNames.add(`border-${token}`)
  for (const token of Object.keys(borderWidthValues)) classNames.add(`border-${token}`)

  for (let opacity = 0; opacity <= 100; opacity += 5) classNames.add(`opacity-${opacity}`)
  for (const token of Object.keys(opacityValues)) classNames.add(`opacity-${token}`)

  for (const token of [...Object.keys(LAYOUT_STYLES), ...Object.keys(TEXT_ALIGN_STYLES)]) {
    classNames.add(token)
  }

  for (const filePath of collectSourceFiles(sourceRoot)) {
    const source = fs.readFileSync(filePath, 'utf8')
    const stringLiterals = /'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"/g
    for (const match of source.matchAll(stringLiterals)) {
      const value = match[1] ?? match[2] ?? ''
      for (const part of value.split(/\s+/)) {
        if (!/^[a-z][a-z0-9:/.-]*$/.test(part)) continue
        classNames.add(part)
      }
    }
  }
  return classNames
}

function buildClassMap() {
  const classMap = {}
  for (const className of [...collectClassNamesFromSource()].sort()) {
    const normalized = normalizeClassName(className)
    if (Object.hasOwn(classMap, normalized)) continue
    const entry = resolveClassNameEntry(normalized)
    if (!entry) continue
    classMap[normalized] = entry
  }
  return classMap
}

function formatKey(key) {
  return /^[a-zA-Z_$][\w$]*$/.test(key) ? key : `'${key}'`
}

function formatValue(value) {
  return typeof value === 'string' ? `'${value}'` : String(value)
}

function formatObject(value, indent) {
  const entries = Object.entries(value)
  const singleLine = `{ ${entries
    .map(([key, item]) => `${formatKey(key)}: ${formatValue(item)}`)
    .join(', ')} }`
  if (indent.length + singleLine.length <= 100) return singleLine
  return `{\n${entries
    .map(([key, item]) => `${indent}  ${formatKey(key)}: ${formatValue(item)},`)
    .join('\n')}\n${indent}}`
}

function formatEntry(entry, indent) {
  const parts = []
  if (entry.view) parts.push(`view: ${formatObject(entry.view, indent + '  ')}`)
  if (entry.text) parts.push(`text: ${formatObject(entry.text, indent + '  ')}`)
  return `{ ${parts.join(', ')} }`
}

function createClassMapSource(classMap) {
  const indent = '  '
  const lines = Object.entries(classMap).map(
    ([className, entry]) => `${indent}${formatKey(className)}: ${formatEntry(entry, indent)},`,
  )
  return [
    '// Generated by scripts/generate-harmony-class-map.cjs from theme/nativewind-v4-preset.cjs',
    '// and the class names used by tsuki components. Do not edit by hand.',
    "import type { TextStyle, ViewStyle } from 'react-native'",
    '',
    'export interface HarmonyStyleEntry {',
    '  view?: ViewStyle',
    '  text?: TextStyle',
    '}',
    '',
    'export const HARMONY_CLASS_MAP: Record<string, HarmonyStyleEntry> = {',
    ...lines,
    '}',
    '',
  ].join('\n')
}

const classMap = buildClassMap()
const source = createClassMapSource(classMap)
fs.mkdirSync(path.dirname(outputPath), { recursive: true })
fs.writeFileSync(outputPath, source, 'utf8')
console.log(
  `Generated ${Object.keys(classMap).length} Harmony class mappings at ${path.relative(packageRoot, outputPath)}`,
)
