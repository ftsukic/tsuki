const RGB_PATTERN =
  /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(\d*\.?\d+))?\s*\)$/i

function parseRgbChannels(color: string): [number, number, number] | null {
  const value = color.trim()
  if (!value) return null

  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value)
  if (hexMatch) {
    const hex = hexMatch[1]
    if (hex.length === 3) {
      return [
        Number.parseInt(`${hex[0]}${hex[0]}`, 16),
        Number.parseInt(`${hex[1]}${hex[1]}`, 16),
        Number.parseInt(`${hex[2]}${hex[2]}`, 16),
      ]
    }
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ]
  }

  const rgbMatch = RGB_PATTERN.exec(value)
  if (!rgbMatch) return null
  const channels = [rgbMatch[1], rgbMatch[2], rgbMatch[3]].map((part) => Number(part))
  if (channels.some((channel) => channel < 0 || channel > 255)) return null
  if (rgbMatch[4] !== undefined) {
    const originalAlpha = Number(rgbMatch[4])
    if (!Number.isFinite(originalAlpha) || originalAlpha < 0 || originalAlpha > 1) return null
  }
  return [channels[0], channels[1], channels[2]]
}

/**
 * Applies a translucent alpha to a solid color for use as a text selection highlight.
 * Unsupported or invalid color values are returned unchanged.
 */
export function getTextSelectionColor(color: string, alpha = 0.25): string {
  try {
    const channels = parseRgbChannels(color)
    if (!channels) return color
    const normalizedAlpha = Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 0.25
    return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${normalizedAlpha})`
  } catch {
    return color
  }
}
