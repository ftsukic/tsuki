import { cva } from 'class-variance-authority'

export const TEXT_BASE_CLASS = 'text-tsuki-foreground'

export const textVariants = cva('', {
  variants: {
    variant: {
      body: 'text-tsuki-text-body-font-size',
      'body-sm': 'text-tsuki-text-body-sm-font-size',
      label: 'text-tsuki-text-label-font-size font-medium',
      caption: 'text-tsuki-text-caption-font-size text-tsuki-muted',
      title: 'text-tsuki-text-title-font-size font-semibold',
      heading: 'text-tsuki-text-heading-font-size font-bold',
    },
  },
  defaultVariants: { variant: 'body' },
})
