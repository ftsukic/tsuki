import { createElement, forwardRef, isValidElement } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { Image, View } from 'react-native'
import type { ImageSourcePropType, ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { EmptyArtwork } from './empty-artwork'
import { EMPTY_CLASS_NAMES } from './style'
import type { EmptyImagePreset, EmptyProps } from './types'

const IMAGE_PRESETS: EmptyImagePreset[] = ['default', 'search', 'network', 'error']

function isImagePreset(image: unknown): image is EmptyImagePreset {
  return typeof image === 'string' && IMAGE_PRESETS.includes(image as EmptyImagePreset)
}

function isRemoteImageUri(image: unknown): image is string {
  return typeof image === 'string' && /^(https?:\/\/|data:image\/)/i.test(image)
}

function isImageSource(image: unknown): image is ImageSourcePropType {
  if (typeof image === 'number') return true
  if (Array.isArray(image)) {
    return image.every(
      (item) =>
        typeof item === 'object' && item !== null && 'uri' in item && typeof item.uri === 'string',
    )
  }
  return (
    typeof image === 'object' &&
    image !== null &&
    !isValidElement(image) &&
    'uri' in image &&
    typeof image.uri === 'string'
  )
}

function hasDimensionClass(className: string | undefined, axis: 'width' | 'height') {
  return (
    className?.split(/\s+/).some((classToken) => {
      const utility = classToken.split(':').at(-1)?.replace(/^!/, '').replace(/!$/, '')
      return axis === 'width'
        ? /^(w-|min-w-|max-w-|size-)/.test(utility ?? '')
        : /^(h-|min-h-|max-h-|size-)/.test(utility ?? '')
    }) ?? false
  )
}

export const Empty = forwardRef<ComponentRef<typeof View>, EmptyProps>(function Empty(
  {
    children,
    description,
    image = 'default',
    imageAccessibilityLabel,
    imageSize = 140,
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
  const [imageWidth, imageHeight] =
    typeof imageSize === 'number' ? [imageSize, imageSize] : imageSize
  const imageLabel = imageAccessibilityLabel?.trim() || undefined
  const hasTitle = title !== undefined && title !== null && title !== false && title !== ''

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
            style: [
              {
                width: hasDimensionClass(classNames?.image, 'width') ? undefined : imageWidth,
                height: hasDimensionClass(classNames?.image, 'height') ? undefined : imageHeight,
              },
              styles?.image,
            ],
          } as ViewProps & { className?: string },
          imagePreset ? (
            <EmptyArtwork preset={imagePreset} />
          ) : isValidElement(image) ? (
            image
          ) : isRemoteImageUri(image) || isImageSource(image) ? (
            <Image
              accessible={imageLabel !== undefined}
              accessibilityLabel={imageLabel}
              source={isRemoteImageUri(image) ? { uri: image } : image}
              resizeMode="contain"
              style={{ height: '100%', width: '100%' }}
            />
          ) : (
            renderTextContent(image)
          ),
        )
      : null,
    hasTitle
      ? renderTextContent(title, {
          accessibilityRole: 'header',
          className: semanticClassName(classNames, 'title', EMPTY_CLASS_NAMES.title),
          style: styles?.title,
        })
      : null,
    description !== undefined && description !== null && description !== false && description !== ''
      ? renderTextContent(description, {
          className: semanticClassName(
            classNames,
            'description',
            `${hasTitle ? 'mt-2 ' : ''}${EMPTY_CLASS_NAMES.description}`,
          ),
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
