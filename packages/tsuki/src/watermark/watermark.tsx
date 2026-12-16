import { createElement, forwardRef, useCallback, useMemo, useRef, useState } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Image, View } from 'react-native'
import type { ImageProps, LayoutChangeEvent, ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { getWatermarkGrid } from './grid'
import { WATERMARK_CLASS_NAMES } from './style'
import type { WatermarkProps } from './types'

function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function positiveOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function nonNegativeOr(value: number | undefined, fallback: number): number {
  const safeFallback = Number.isFinite(fallback) ? Math.max(0, fallback) : 0
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : safeFallback
}

function clampOpacity(value: number | undefined, fallback: number): number {
  return Math.min(1, Math.max(0, finiteOr(value, fallback)))
}

function hasContent(content: WatermarkProps['content']): boolean {
  return typeof content === 'string'
    ? content.length > 0
    : Boolean(content?.some((line) => line.length > 0))
}

export const Watermark = forwardRef<ComponentRef<typeof View>, WatermarkProps>(function Watermark(
  {
    children,
    content,
    image,
    imageResizeMode = 'contain',
    width,
    height,
    gapX,
    gapY,
    offsetX,
    offsetY,
    rotate,
    opacity,
    zIndex,
    staggered = true,
    className,
    classNames,
    style,
    styles,
    onLayout,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const tokens = theme.components.Watermark
  const resolvedWidth = positiveOr(width, positiveOr(tokens.width, 120))
  const resolvedHeight = positiveOr(height, positiveOr(tokens.height, 64))
  const resolvedGapX = nonNegativeOr(gapX, Math.max(0, tokens.gapX))
  const resolvedGapY = nonNegativeOr(gapY, Math.max(0, tokens.gapY))
  const resolvedOffsetX = finiteOr(offsetX, 0)
  const resolvedOffsetY = finiteOr(offsetY, 0)
  const resolvedRotate = finiteOr(rotate, finiteOr(tokens.rotate, -22))
  const resolvedOpacity = clampOpacity(opacity, clampOpacity(tokens.opacity, 0.15))
  const resolvedZIndex = finiteOr(zIndex, finiteOr(tokens.zIndex, 1))
  const layoutRef = useRef({ width: 0, height: 0 })
  const [layout, setLayout] = useState(layoutRef.current)
  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width: nextWidth, height: nextHeight } = event.nativeEvent.layout
      if (Number.isFinite(nextWidth) && Number.isFinite(nextHeight)) {
        const next = { width: Math.max(0, nextWidth), height: Math.max(0, nextHeight) }
        if (layoutRef.current.width !== next.width || layoutRef.current.height !== next.height) {
          layoutRef.current = next
          setLayout(next)
        }
      }
      onLayout?.(event)
    },
    [onLayout],
  )
  const grid = useMemo(
    () =>
      getWatermarkGrid({
        containerWidth: layout.width,
        containerHeight: layout.height,
        width: resolvedWidth,
        height: resolvedHeight,
        gapX: resolvedGapX,
        gapY: resolvedGapY,
        offsetX: resolvedOffsetX,
        offsetY: resolvedOffsetY,
        rotate: resolvedRotate,
        staggered,
      }),
    [
      layout.width,
      layout.height,
      resolvedWidth,
      resolvedHeight,
      resolvedGapX,
      resolvedGapY,
      resolvedOffsetX,
      resolvedOffsetY,
      resolvedRotate,
      staggered,
    ],
  )
  const hasImage = image !== undefined && image !== null
  const shouldRenderWatermark = hasImage || hasContent(content)
  const contentText = typeof content === 'string' ? content : content?.join('\n')

  const overlay = shouldRenderWatermark
    ? createElement(
        View,
        {
          pointerEvents: 'none',
          accessible: false,
          accessibilityElementsHidden: true,
          importantForAccessibility: 'no-hide-descendants',
          className: semanticClassName(classNames, 'overlay', WATERMARK_CLASS_NAMES.overlay),
          style: [
            styles?.overlay,
            {
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              overflow: 'hidden',
              zIndex: resolvedZIndex,
            },
          ],
        } as ViewProps & { className?: string },
        ...Array.from({ length: grid.rowCount * grid.columnCount }, (_, index) => {
          const row = Math.floor(index / grid.columnCount)
          const column = index % grid.columnCount
          const markContent = hasImage
            ? createElement(Image, {
                resizeMode: imageResizeMode,
                source: image,
                className: semanticClassName(classNames, 'image', WATERMARK_CLASS_NAMES.image),
                style: [{ width: '100%', height: '100%' }, styles?.image],
              } as ImageProps & { className?: string })
            : renderTextContent(contentText, {
                className: semanticClassName(classNames, 'text', WATERMARK_CLASS_NAMES.text),
                style: [
                  {
                    color: tokens.color,
                    fontFamily: theme.typography.fontFamily,
                    fontSize: tokens.fontSize,
                    lineHeight: tokens.lineHeight,
                    textAlign: 'center',
                  },
                  styles?.text,
                ],
              })
          return createElement(
            View,
            {
              key: `${row}-${column}`,
              className: semanticClassName(classNames, 'mark', WATERMARK_CLASS_NAMES.mark),
              style: [
                {
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'absolute',
                  width: resolvedWidth,
                  height: resolvedHeight,
                  opacity: resolvedOpacity,
                  transform: [{ rotate: `${resolvedRotate}deg` }],
                },
                styles?.mark,
                {
                  left:
                    grid.startX +
                    column * (resolvedWidth + resolvedGapX) +
                    (row % 2 ? grid.staggerOffset : 0),
                  top: grid.startY + row * (resolvedHeight + resolvedGapY),
                },
              ],
            } as ViewProps & { className?: string },
            markContent,
          )
        }),
      )
    : null

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      onLayout: handleLayout,
      className: semanticClassName(classNames, 'root', WATERMARK_CLASS_NAMES.root, className),
      style: [{ position: 'relative' }, styles?.root, style],
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    renderTextContent(children),
    overlay,
  )
})

Watermark.displayName = 'Watermark'
