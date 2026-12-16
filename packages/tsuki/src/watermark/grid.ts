export const MAX_WATERMARK_ROWS = 32
export const MAX_WATERMARK_COLUMNS = 32
export const MAX_WATERMARK_TILES = 1000

export interface WatermarkGridOptions {
  containerWidth: number
  containerHeight: number
  width: number
  height: number
  gapX: number
  gapY: number
  offsetX: number
  offsetY: number
  rotate?: number
  staggered?: boolean
}

export interface WatermarkGrid {
  rowCount: number
  columnCount: number
  startX: number
  startY: number
  staggerOffset: number
}

function finite(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback
}

function positive(value: number, fallback: number): number {
  return Number.isFinite(value) && value > 0 ? value : fallback
}

function count(value: number, maximum: number): number {
  return Math.min(maximum, Math.max(0, Math.ceil(value)))
}

export function getWatermarkGrid({
  containerWidth,
  containerHeight,
  width,
  height,
  gapX,
  gapY,
  offsetX,
  offsetY,
  rotate = 0,
  staggered = true,
}: WatermarkGridOptions): WatermarkGrid {
  const tileWidth = positive(width, 1)
  const tileHeight = positive(height, 1)
  const stepX = tileWidth + Math.max(0, finite(gapX))
  const stepY = tileHeight + Math.max(0, finite(gapY))
  const safeWidth = Math.max(0, finite(containerWidth))
  const safeHeight = Math.max(0, finite(containerHeight))
  const normalizedX = finite(offsetX) % stepX
  const normalizedY = finite(offsetY) % stepY
  const radians = (finite(rotate) * Math.PI) / 180
  const rotatedWidth =
    Math.abs(tileWidth * Math.cos(radians)) + Math.abs(tileHeight * Math.sin(radians))
  const rotatedHeight =
    Math.abs(tileHeight * Math.cos(radians)) + Math.abs(tileWidth * Math.sin(radians))
  const overscanX = Math.max(0, (rotatedWidth - tileWidth) / 2)
  const overscanY = Math.max(0, (rotatedHeight - tileHeight) / 2)
  const staggerOffset = staggered ? stepX / 2 : 0
  const horizontalOverscan = overscanX + staggerOffset
  const rowCount =
    safeHeight === 0
      ? 0
      : count((safeHeight + 2 * overscanY + Math.abs(normalizedY)) / stepY, MAX_WATERMARK_ROWS) + 2
  const columnCount =
    safeWidth === 0
      ? 0
      : Math.min(
          MAX_WATERMARK_COLUMNS,
          count(
            (safeWidth + 2 * horizontalOverscan + Math.abs(normalizedX)) / stepX,
            MAX_WATERMARK_COLUMNS,
          ) + 2,
        )
  let boundedRows = Math.min(rowCount, MAX_WATERMARK_ROWS)
  if (columnCount > 0 && boundedRows * columnCount > MAX_WATERMARK_TILES) {
    boundedRows = Math.floor(MAX_WATERMARK_TILES / columnCount)
  }

  return {
    rowCount: boundedRows,
    columnCount,
    startX: normalizedX - stepX - horizontalOverscan,
    startY: normalizedY - stepY - overscanY,
    staggerOffset,
  }
}
