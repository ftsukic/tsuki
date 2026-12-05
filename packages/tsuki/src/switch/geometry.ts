import type { SwitchSize } from './types'

export interface SwitchGeometry {
  width: number
  height: number
  thumbInset: number
  thumbSize: number
  borderRadius: number
}

interface SwitchGeometryTokens {
  width: number
  height: number
  thumbInset: number
}

export function getSwitchGeometry(
  size: SwitchSize | number | undefined,
  tokens: SwitchGeometryTokens,
): SwitchGeometry {
  let width = tokens.width
  let height = tokens.height

  if (size === 'small') {
    width = 32
    height = 20
  } else if (size === 'large') {
    width = 52
    height = 32
  } else if (typeof size === 'number') {
    height = Number.isFinite(size) && size > 0 ? size : tokens.height
    width = (height * tokens.width) / Math.max(1, tokens.height)
  }

  const thumbInset = Math.max(0, (tokens.thumbInset * height) / Math.max(1, tokens.height))
  const thumbSize = Math.max(0, height - thumbInset * 2)

  return {
    width,
    height,
    thumbInset,
    thumbSize,
    borderRadius: height / 2,
  }
}
