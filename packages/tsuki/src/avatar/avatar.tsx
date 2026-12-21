import { Children, createElement, forwardRef, isValidElement, useEffect, useState } from 'react'
import type { ComponentProps, ComponentRef, ReactElement, ReactNode, RefAttributes } from 'react'
import { Image, View } from 'react-native'
import type { ImageSourcePropType, ViewProps } from 'react-native'
import { cn } from '../style/cn'
import { semanticClassName } from '../style/semantic'
import { CHROME_MAX_FONT_SIZE_MULTIPLIER, renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import type {
  AvatarGroupProps,
  AvatarImageRenderProps,
  AvatarProps,
  AvatarSource,
  AvatarStyles,
  AvatarSize,
} from './types'
import { resolveAvatarRadius, resolveAvatarSize } from './style'

function normalizeSource(source: AvatarSource): ImageSourcePropType {
  return typeof source === 'string' ? { uri: source } : source
}

function renderContent(
  value: ReactNode,
  className: string | undefined,
  style: AvatarStyles['content'],
  textClassName: string | undefined,
  textStyle: AvatarStyles['text'],
  size: number,
  fontScale: number,
  color: AvatarProps['color'],
) {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'bigint' ||
    Array.isArray(value)
  ) {
    return renderTextContent(value, (text) => {
      const characterCount = Array.from(String(text)).length
      return {
        className: textClassName,
        maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
        numberOfLines: 1,
        style: [
          {
            color,
            fontSize: Math.max(
              10,
              Math.round(size * (characterCount === 1 ? 0.42 : 0.34) * fontScale),
            ),
            maxWidth: '100%',
            textAlign: 'center',
            includeFontPadding: false,
          },
          textStyle,
        ],
      }
    })
  }
  if (value == null || typeof value === 'boolean') return null
  return createElement(
    View,
    { className, style: [{ alignItems: 'center', justifyContent: 'center' }, style] } as ViewProps,
    value,
  )
}

export const Avatar = forwardRef<ComponentRef<typeof View>, AvatarProps>(function Avatar(
  {
    children,
    size = 'medium',
    shape = 'circle',
    src,
    source,
    text,
    icon,
    fallback,
    background,
    color,
    alt,
    bordered = false,
    className,
    classNames,
    style,
    styles,
    renderImage,
    onError,
    accessibilityLabel,
    accessibilityRole,
    accessible,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const resolvedSource = source === undefined ? src : source
  const [failedImage, setFailedImage] = useState<AvatarSource | undefined>()
  const imageFailed = resolvedSource !== undefined && failedImage === resolvedSource
  useEffect(() => {
    if (failedImage !== undefined && failedImage !== resolvedSource) setFailedImage(undefined)
  }, [failedImage, resolvedSource])

  const resolvedSize = resolveAvatarSize(size, theme.components.Avatar)
  const resolvedRadius = resolveAvatarRadius(
    shape,
    resolvedSize,
    theme.components.Avatar.borderRadius,
  )
  const resolvedColor = color ?? theme.semantic.colorForeground
  const resolvedBackground = background ?? theme.semantic.colorFillStrong
  const imageSource = resolvedSource === undefined ? undefined : normalizeSource(resolvedSource)
  const contentText = text ?? children
  const selectedContent =
    !imageFailed && imageSource !== undefined
      ? null
      : fallback != null
        ? fallback
        : icon != null && icon !== false
          ? icon
          : contentText
  const rootClass = semanticClassName(
    classNames,
    'root',
    'items-center justify-center overflow-hidden flex-shrink-0',
    className,
  )
  const handleError: NonNullable<AvatarProps['onError']> = (event) => {
    if (resolvedSource !== undefined) setFailedImage(resolvedSource)
    onError?.(event)
  }
  const imageRenderProps: AvatarImageRenderProps | undefined =
    imageSource !== undefined && !imageFailed
      ? {
          source: imageSource,
          resizeMode: 'cover',
          onError: handleError,
          accessibilityLabel: alt,
          className: semanticClassName(classNames, 'image'),
          style: [{ width: '100%', height: '100%' }, styles?.image],
        }
      : undefined
  const image =
    imageRenderProps === undefined
      ? null
      : renderImage
        ? renderImage(imageRenderProps)
        : createElement(
            Image,
            imageRenderProps as ComponentProps<typeof Image> & { className?: string },
          )
  const content =
    image !== null
      ? image
      : selectedContent != null && selectedContent !== false
        ? fallback != null && selectedContent === fallback
          ? createElement(
              View,
              {
                className: semanticClassName(classNames, 'fallback'),
                style: [{ alignItems: 'center', justifyContent: 'center' }, styles?.fallback],
              } as ViewProps,
              renderContent(
                fallback,
                semanticClassName(classNames, 'content'),
                styles?.content,
                semanticClassName(classNames, 'text'),
                styles?.text,
                resolvedSize,
                theme.components.Avatar.fontScale,
                resolvedColor,
              ),
            )
          : selectedContent === icon
            ? createElement(
                View,
                {
                  className: semanticClassName(classNames, 'icon'),
                  style: [{ alignItems: 'center', justifyContent: 'center' }, styles?.icon],
                } as ViewProps,
                renderTextContent(selectedContent),
              )
            : renderContent(
                selectedContent,
                semanticClassName(classNames, 'content'),
                styles?.content,
                semanticClassName(classNames, 'text'),
                styles?.text,
                resolvedSize,
                theme.components.Avatar.fontScale,
                resolvedColor,
              )
        : null

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessible: accessible ?? true,
      accessibilityRole: accessibilityRole ?? 'image',
      accessibilityLabel: accessibilityLabel ?? alt,
      className: rootClass,
      style: [
        {
          width: resolvedSize,
          height: resolvedSize,
          borderRadius: resolvedRadius,
          backgroundColor: resolvedBackground,
          borderWidth: bordered ? 1 : 0,
          borderColor: theme.semantic.colorBorder,
        },
        styles?.root,
        style,
      ],
    } as ViewProps & RefAttributes<ComponentRef<typeof View>>,
    content,
  )
})

Avatar.displayName = 'Avatar'

export function AvatarGroup({
  children,
  maxCount,
  size,
  shape,
  overlap,
  renderExtra,
  className,
  classNames,
  style,
  styles,
  ...viewProps
}: AvatarGroupProps) {
  const theme = useTsukiTheme()
  const avatars = Children.toArray(children).filter(
    (child): child is ReactElement<AvatarProps> =>
      isValidElement<AvatarProps>(child) && child.type === Avatar,
  )
  const countLimit =
    maxCount === undefined || !Number.isFinite(maxCount)
      ? undefined
      : Math.max(0, Math.floor(maxCount))
  const visibleAvatars = countLimit === undefined ? avatars : avatars.slice(0, countLimit)
  const overflowCount = avatars.length - visibleAvatars.length
  const groupSize: AvatarSize = size ?? avatars[0]?.props.size ?? 'medium'
  const groupShape = shape ?? avatars[0]?.props.shape ?? 'circle'
  const resolvedSize = resolveAvatarSize(groupSize, theme.components.Avatar)
  const groupOverlap =
    overlap === undefined
      ? theme.components.Avatar.groupOverlap
      : Number.isFinite(overlap)
        ? Math.max(0, overlap)
        : 0
  const borderColor = theme.semantic.colorBackground
  const extra =
    overflowCount > 0
      ? renderExtra
        ? renderExtra(overflowCount)
        : createElement(Avatar, {
            size: groupSize,
            shape: groupShape,
            text: `+${overflowCount}`,
            background: theme.semantic.colorFillStrong,
            color: theme.semantic.colorForeground,
            accessible: false,
            styles: { root: styles?.extraAvatar, text: styles?.extraText },
          })
      : null

  return createElement(
    View,
    {
      ...viewProps,
      className: semanticClassName(
        classNames,
        'root',
        'flex-row items-center self-start',
        className,
      ),
      style: [
        { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
        styles?.root,
        style,
      ],
    } as ViewProps,
    ...visibleAvatars.map((avatar, index) => {
      const childStyles = avatar.props.styles
      const mergedStyles: AvatarStyles = {
        ...childStyles,
        root: [
          {
            marginLeft: index === 0 ? 0 : -groupOverlap,
            borderWidth: theme.components.Avatar.groupBorderWidth,
            borderColor,
          },
          styles?.item,
          childStyles?.root,
        ],
      }
      return createElement(Avatar, {
        ...avatar.props,
        key: avatar.key ?? index,
        size: avatar.props.size ?? groupSize,
        shape: avatar.props.shape ?? groupShape,
        classNames: {
          ...avatar.props.classNames,
          root: cn(classNames?.item, avatar.props.classNames?.root),
        },
        styles: mergedStyles,
      })
    }),
    extra !== null
      ? createElement(
          View,
          {
            accessible: true,
            accessibilityRole: 'image',
            accessibilityLabel: `${overflowCount} more avatars`,
            className: semanticClassName(classNames, 'extra'),
            style: [
              renderExtra
                ? {
                    marginLeft: visibleAvatars.length === 0 ? 0 : -groupOverlap,
                    minHeight: resolvedSize,
                    justifyContent: 'center',
                  }
                : {
                    marginLeft: visibleAvatars.length === 0 ? 0 : -groupOverlap,
                    width: resolvedSize,
                    height: resolvedSize,
                    borderRadius: resolveAvatarRadius(
                      groupShape,
                      resolvedSize,
                      theme.components.Avatar.borderRadius,
                    ),
                    borderWidth: theme.components.Avatar.groupBorderWidth,
                    borderColor,
                  },
              styles?.extra,
            ],
          } as ViewProps,
          extra,
        )
      : null,
  )
}

AvatarGroup.displayName = 'AvatarGroup'
