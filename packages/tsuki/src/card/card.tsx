import { forwardRef } from 'react'
import type { ComponentRef } from 'react'
import type { View } from 'react-native'
import { cn } from '../style/cn'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { Surface } from '../surface'
import { CardStyleContext } from './context'
import { CardBody } from './card-body'
import { CardFooter } from './card-footer'
import { CardHeader } from './card-header'
import type { CardProps } from './types'

const CardRoot = forwardRef<ComponentRef<typeof View>, CardProps>(function Card(
  { className, classNames, styles, style, children, ...props },
  ref,
) {
  return (
    <CardStyleContext.Provider value={{ classNames, styles }}>
      <Surface
        {...props}
        className={semanticClassName(
          classNames,
          'root',
          cn('rounded-tsuki-card p-tsuki-card gap-tsuki-card-gap', classNames?.root),
          className,
        )}
        style={[styles?.root, style]}
        ref={ref}
      >
        {renderTextContent(children)}
      </Surface>
    </CardStyleContext.Provider>
  )
})

CardRoot.displayName = 'Card'

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
})
