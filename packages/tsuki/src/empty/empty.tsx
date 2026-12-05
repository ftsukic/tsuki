import { createElement, forwardRef } from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { EmptyArtwork } from './empty-artwork'
import { EMPTY_CLASS_NAMES } from './style'
import type { EmptyImagePreset, EmptyProps } from './types'

const IMAGE_PRESETS: EmptyImagePreset[] = ['default', 'search', 'network', 'error']

function isImagePreset(image: ReactNode): image is EmptyImagePreset {
  return typeof image === 'string' && IMAGE_PRESETS.includes(image as EmptyImagePreset)
}

export const Empty = forwardRef<ComponentRef<typeof View>, EmptyProps>(function Empty(
  {
    children,
    description,
    image = 'default',
    imageAccessibilityLabel,
    title,
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    ...viewProps
  },
  ref,
) {
  const { semantic } = useTsukiTheme()
  const hasImage = image !== null && image !== false && image !== ''
  const imagePreset = isImagePreset(image) ? image : undefined
  const imageLabel = imageAccessibilityLabel?.trim() || undefined

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessibilityRole,
      className: semanticClassName(classNames, 'root', EMPTY_CLASS_NAMES.root, className),
      style: [styles?.root, style],
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    hasImage
      ? createElement(
          View,
          {
            accessible: imagePreset ? imageLabel !== undefined : undefined,
            accessibilityRole: imagePreset && imageLabel ? 'image' : undefined,
            accessibilityLabel: imagePreset ? imageLabel : undefined,
            accessibilityElementsHidden: imagePreset ? !imageLabel : undefined,
            importantForAccessibility: imagePreset
              ? imageLabel
                ? 'yes'
                : 'no-hide-descendants'
              : undefined,
            className: semanticClassName(classNames, 'image', EMPTY_CLASS_NAMES.image),
            style: styles?.image,
          } as ViewProps & { className?: string },
          imagePreset ? <EmptyArtwork preset={imagePreset} /> : renderTextContent(image),
        )
      : null,
    title !== undefined && title !== null && title !== false && title !== ''
      ? renderTextContent(title, {
          accessibilityRole: 'header',
          className: semanticClassName(classNames, 'title', EMPTY_CLASS_NAMES.title),
          style: styles?.title,
        })
      : null,
    description !== undefined && description !== null && description !== false && description !== ''
      ? renderTextContent(description, {
          className: semanticClassName(classNames, 'description', EMPTY_CLASS_NAMES.description),
          style: [{ color: semantic.colorMuted }, styles?.description],
        })
      : null,
    children !== undefined && children !== null && children !== false
      ? createElement(
          View,
          {
            className: semanticClassName(classNames, 'actions', EMPTY_CLASS_NAMES.actions),
            style: styles?.actions,
          } as ViewProps & { className?: string },
          renderTextContent(children),
        )
      : null,
  )
})

Empty.displayName = 'Empty'
