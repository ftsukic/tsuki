import { createElement, forwardRef, useContext } from 'react'
import type { ComponentRef, ReactNode, RefAttributes } from 'react'
import { Pressable, View } from 'react-native'
import type { PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { Divider } from '../divider'
import { Icon } from '../icon'
import { semanticClassName } from '../style/semantic'
import { CHROME_MAX_FONT_SIZE_MULTIPLIER, renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { getNavbarInsetStyle } from './style'
import type { NavbarProps } from './types'

function textClassProps(className: string, style?: StyleProp<TextStyle>) {
  return { className, style }
}

function viewClassProps(className?: string, style?: StyleProp<ViewStyle>) {
  return { className, style }
}

function renderTitleContent(
  content: ReactNode,
  className: string,
  style: StyleProp<TextStyle>,
  testID?: string,
) {
  if (content == null) return null
  return renderTextContent(content, {
    ...textClassProps(className, style),
    ellipsizeMode: 'tail',
    maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
    numberOfLines: 1,
    testID,
  })
}

function hasCustomContent(content: ReactNode): boolean {
  return content !== undefined && content !== null && content !== false
}

export const Navbar = forwardRef<ComponentRef<typeof View>, NavbarProps>(function Navbar(
  {
    title,
    subtitle,
    leftContent,
    rightContent,
    showBack = false,
    backIcon,
    backIconColor,
    backText,
    backAccessibilityLabel,
    backDisabled = false,
    onBack,
    border = true,
    safeAreaInsetTop = false,
    transparent = false,
    align = 'center',
    className,
    classNames,
    style,
    styles,
    accessibilityRole,
    testID,
    ...viewProps
  },
  ref,
) {
  const theme = useTsukiTheme()
  const safeAreaInsets = useContext(SafeAreaInsetsContext)
  const rootClassName = semanticClassName(
    classNames,
    'root',
    ['relative', transparent ? 'bg-transparent' : 'bg-tsuki-background'],
    className,
  )
  const barClassName = semanticClassName(classNames, 'bar', [
    'relative flex-row items-center h-tsuki-navbar',
    align === 'left' ? 'gap-2 px-tsuki-navbar-horizontal-padding' : undefined,
  ])
  const leftClassName = semanticClassName(
    classNames,
    'left',
    align === 'center'
      ? 'absolute bottom-0 left-0 top-0 flex-row items-center px-tsuki-navbar-horizontal-padding'
      : 'flex-row items-center',
  )
  const rightClassName = semanticClassName(
    classNames,
    'right',
    align === 'center'
      ? 'absolute bottom-0 right-0 top-0 flex-row items-center px-tsuki-navbar-horizontal-padding'
      : 'flex-row items-center',
  )
  const titleClassName = semanticClassName(
    classNames,
    'title',
    align === 'center'
      ? 'absolute bottom-0 left-[20%] right-[20%] top-0 items-center justify-center'
      : 'min-w-0 flex-1 items-start justify-center',
  )
  const titleTextClassName = semanticClassName(classNames, 'titleText', [
    'text-tsuki-navbar-title text-tsuki-foreground font-semibold',
    align === 'center' ? 'text-center' : undefined,
  ])
  const subtitleClassName = semanticClassName(
    classNames,
    'subtitle',
    align === 'center' ? 'items-center' : 'items-start',
  )
  const subtitleTextClassName = semanticClassName(
    classNames,
    'subtitleText',
    'text-tsuki-navbar-subtitle text-tsuki-muted',
  )
  const hasLeftContent = hasCustomContent(leftContent)
  const showLeftSlot = hasLeftContent || (showBack && !hasLeftContent)
  const showTitle = title != null || subtitle != null
  const showRightSlot = hasCustomContent(rightContent)
  const backButtonClassName = semanticClassName(classNames, 'backButton', [
    'min-h-11 flex-row items-center justify-center gap-1',
    backDisabled ? 'opacity-40' : undefined,
  ])
  const backTextClassName = semanticClassName(
    classNames,
    'backText',
    'text-tsuki-navbar-action text-tsuki-foreground',
  )
  const backLabel = backAccessibilityLabel ?? backText ?? 'Go back'
  const backIconContent =
    backIcon === undefined
      ? createElement(Icon, {
          name: 'LeftOutlined',
          size: theme.components.Navbar.iconSize,
          color: backIconColor ?? theme.semantic.colorForeground,
          className: classNames?.backIcon,
          style: styles?.backIcon,
          testID: testID === undefined ? undefined : `${testID}-back-icon`,
        })
      : createElement(
          View,
          {
            ...viewClassProps(classNames?.backIcon, styles?.backIcon),
            pointerEvents: 'none',
            testID: testID === undefined ? undefined : `${testID}-back-icon`,
          } as ViewProps & { className?: string },
          renderTextContent(backIcon, {
            maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
            style: { color: backIconColor ?? theme.semantic.colorForeground },
          }),
        )
  const backButton =
    showBack && !hasLeftContent
      ? createElement(
          Pressable,
          {
            accessibilityLabel: backLabel,
            accessibilityRole: 'button',
            accessibilityState: backDisabled ? { disabled: true } : undefined,
            disabled: backDisabled,
            hitSlop: 8,
            onPress: onBack,
            ...viewClassProps(backButtonClassName, styles?.backButton),
            testID: testID === undefined ? undefined : `${testID}-back`,
          } as PressableProps & { className?: string },
          backIconContent,
          backText == null
            ? null
            : renderTextContent(backText, {
                ...textClassProps(backTextClassName, [
                  { color: theme.semantic.colorForeground },
                  styles?.backText,
                ]),
                ellipsizeMode: 'tail',
                maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
                numberOfLines: 1,
                testID: testID === undefined ? undefined : `${testID}-back-text`,
              }),
        )
      : renderTextContent(leftContent, {
          ...textClassProps('text-tsuki-navbar-action text-tsuki-foreground', {
            color: theme.semantic.colorForeground,
          }),
          maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
        })

  const titleContent = showTitle
    ? createElement(
        View,
        {
          ...viewClassProps(titleClassName, styles?.title),
          pointerEvents: align === 'center' ? 'none' : 'box-none',
          testID: testID === undefined ? undefined : `${testID}-title`,
        } as ViewProps & { className?: string },
        renderTitleContent(
          title,
          titleTextClassName,
          [{ color: theme.semantic.colorForeground }, styles?.titleText],
          testID === undefined ? undefined : `${testID}-title-text`,
        ),
        subtitle == null
          ? null
          : createElement(
              View,
              {
                ...viewClassProps(subtitleClassName, styles?.subtitle),
                testID: testID === undefined ? undefined : `${testID}-subtitle`,
              } as ViewProps & { className?: string },
              renderTitleContent(
                subtitle,
                subtitleTextClassName,
                [{ color: theme.semantic.colorMuted }, styles?.subtitleText],
                testID === undefined ? undefined : `${testID}-subtitle-text`,
              ),
            ),
      )
    : null

  const leftSlot = showLeftSlot
    ? createElement(
        View,
        {
          ...viewClassProps(leftClassName, [
            align === 'center'
              ? { paddingHorizontal: theme.components.Navbar.horizontalPadding }
              : undefined,
            styles?.left,
          ]),
          pointerEvents: align === 'center' ? 'box-none' : 'auto',
          testID: testID === undefined ? undefined : `${testID}-left`,
        } as ViewProps & { className?: string },
        backButton,
      )
    : null
  const rightSlot = showRightSlot
    ? createElement(
        View,
        {
          ...viewClassProps(rightClassName, [
            align === 'center'
              ? { paddingHorizontal: theme.components.Navbar.horizontalPadding }
              : undefined,
            styles?.right,
          ]),
          testID: testID === undefined ? undefined : `${testID}-right`,
        } as ViewProps & { className?: string },
        renderTextContent(rightContent, {
          ...textClassProps('text-tsuki-navbar-action text-tsuki-primary', {
            color: theme.semantic.colorPrimary,
          }),
          maxFontSizeMultiplier: CHROME_MAX_FONT_SIZE_MULTIPLIER,
        }),
      )
    : null

  return createElement(
    View,
    {
      ...viewProps,
      ref,
      accessibilityRole: accessibilityRole ?? 'header',
      ...viewClassProps(rootClassName, [
        transparent ? undefined : { backgroundColor: theme.semantic.colorBackground },
        getNavbarInsetStyle(safeAreaInsetTop, safeAreaInsets?.top ?? 0),
        styles?.root,
        style,
      ]),
      testID,
    } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string },
    createElement(
      View,
      {
        ...viewClassProps(barClassName, [
          {
            minHeight: theme.components.Navbar.height,
            ...(align === 'left'
              ? { paddingHorizontal: theme.components.Navbar.horizontalPadding }
              : undefined),
          },
          styles?.bar,
        ]),
        pointerEvents: 'box-none',
        testID: testID === undefined ? undefined : `${testID}-bar`,
      } as ViewProps & { className?: string },
      leftSlot,
      titleContent,
      rightSlot,
      border
        ? createElement(Divider, {
            accessible: false,
            className: semanticClassName(classNames, 'divider', 'absolute bottom-0 left-0 right-0'),
            pointerEvents: 'none',
            style: styles?.divider,
            testID: testID === undefined ? undefined : `${testID}-divider`,
          })
        : null,
    ),
  )
})

Navbar.displayName = 'Navbar'
