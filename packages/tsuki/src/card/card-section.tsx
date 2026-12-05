import { createElement, forwardRef, useContext } from 'react'
import type { ComponentRef, RefAttributes } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { CardStyleContext } from './context'
import type { CardHeaderProps } from './types'

const sectionPaddingClasses = {
  headerPadding: 'p-tsuki-card-header',
  bodyPadding: 'p-tsuki-card-body',
  footerPadding: 'p-tsuki-card-footer',
} as const

export const CardSection = forwardRef<
  ComponentRef<typeof View>,
  CardHeaderProps & { token: keyof typeof sectionPaddingClasses }
>(function CardSection({ token, padding, className, style, children, ...viewProps }, ref) {
  const { classNames, styles } = useContext(CardStyleContext)
  const slot = token === 'headerPadding' ? 'header' : token === 'footerPadding' ? 'footer' : 'body'
  const props = {
    ...viewProps,
    ref,
    className: semanticClassName(classNames, slot, sectionPaddingClasses[token], className),
    style: [padding !== undefined ? { padding } : undefined, styles?.[slot], style],
    children: renderTextContent(children),
  } as ViewProps & RefAttributes<ComponentRef<typeof View>> & { className?: string }

  return createElement(View, props)
})

CardSection.displayName = 'CardSection'
