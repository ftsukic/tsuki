export const FLOATING_PANEL_DEFAULT_MIN_ANCHOR = 100
export const FLOATING_PANEL_DEFAULT_VIEWPORT_HEIGHT = 800
export const FLOATING_PANEL_DAMPING = 0.2
export const FLOATING_PANEL_VELOCITY_PROJECTION = 0.2

function resolveWindowHeight(windowHeight: number): number {
  return typeof windowHeight === 'number' && Number.isFinite(windowHeight) && windowHeight > 0
    ? windowHeight
    : FLOATING_PANEL_DEFAULT_VIEWPORT_HEIGHT
}

export function getDefaultAnchors(windowHeight: number): number[] {
  const height = resolveWindowHeight(windowHeight)
  return [FLOATING_PANEL_DEFAULT_MIN_ANCHOR, Math.round(height * 0.45), Math.round(height * 0.78)]
}

export function normalizeAnchors(
  anchors: readonly number[] | undefined | null,
  windowHeight = FLOATING_PANEL_DEFAULT_VIEWPORT_HEIGHT,
): number[] {
  const valid = (anchors ?? []).filter(
    (anchor): anchor is number =>
      typeof anchor === 'number' && Number.isFinite(anchor) && anchor > 0,
  )
  const unique = Array.from(new Set(valid)).sort((left, right) => left - right)
  if (unique.length > 0) return unique
  return Array.from(new Set(getDefaultAnchors(windowHeight))).sort((left, right) => left - right)
}

export const resolveAnchors = normalizeAnchors

export function clampHeight(height: number, min: number, max: number): number {
  'worklet'
  if (!Number.isFinite(height)) return min
  if (max <= min) return min
  return Math.min(max, Math.max(min, height))
}

export function dampHeight(height: number, min: number, max: number, damping = 0.2): number {
  'worklet'
  if (!Number.isFinite(height)) return min
  if (max <= min) return min
  const ratio = Number.isFinite(damping) && damping >= 0 ? damping : 0.2
  if (height < min) return min - (min - height) * ratio
  if (height > max) return max + (height - max) * ratio
  return height
}

export const clampDampedHeight = dampHeight
export const rubberBandHeight = dampHeight

export function getNearestAnchor(anchors: readonly number[], target: number): number {
  if (anchors.length === 0) return target
  let nearest = anchors[0]
  let bestDistance = Math.abs(nearest - target)
  for (let index = 1; index < anchors.length; index += 1) {
    const candidate = anchors[index]
    const distance = Math.abs(candidate - target)
    if (distance <= bestDistance) {
      bestDistance = distance
      nearest = candidate
    }
  }
  return nearest
}

export const findNearestAnchor = getNearestAnchor
export const getClosestAnchor = getNearestAnchor

export function getAdjacentAnchor(
  anchors: readonly number[],
  height: number,
  direction: number,
): number {
  if (anchors.length === 0) return height
  if (direction > 0) {
    return anchors.find((anchor) => anchor > height) ?? anchors[anchors.length - 1]
  }
  for (let index = anchors.length - 1; index >= 0; index -= 1) {
    if (anchors[index] < height) return anchors[index]
  }
  return anchors[0]
}
