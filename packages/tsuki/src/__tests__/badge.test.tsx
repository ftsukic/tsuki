import { act, render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { StyleSheet } from 'react-native'
import type { View } from 'react-native'
import { Badge, Text, TsukiProvider } from '..'

function styleOf(id: string) {
  return StyleSheet.flatten(screen.getByTestId(id).props.style)
}

it('renders dot mode in preference to count and text', async () => {
  await render(
    <Badge testID="dot" dot count={8} text="New">
      <Text>Inbox</Text>
    </Badge>,
  )

  expect(screen.getByText('Inbox')).toBeOnTheScreen()
  expect(screen.getByTestId('dot-indicator').props).toMatchObject({
    accessible: true,
    accessibilityRole: 'text',
    accessibilityLabel: 'Notification',
    className: expect.stringContaining('h-2'),
  })
  expect(screen.queryByText('8')).toBeNull()
  expect(screen.queryByText('New')).toBeNull()
})

it('caps counts, supports custom text and applies showZero', async () => {
  await render(
    <>
      <Badge testID="default-max" count={100} />
      <Badge testID="custom-max" count={11} maxCount={10} />
      <Badge testID="zero-hidden" count={0}>
        <Text>Tasks</Text>
      </Badge>
      <Badge testID="zero-shown" count={0} showZero />
      <Badge testID="custom-text" count={25} text="New" />
      <Badge testID="invalid-max" count={100} maxCount={-1} />
      <Badge testID="negative-count" count={-2} />
    </>,
  )

  expect(screen.getAllByText('99+')).toHaveLength(2)
  expect(screen.getByText('10+')).toBeOnTheScreen()
  expect(screen.getByText('Tasks')).toBeOnTheScreen()
  expect(screen.queryByTestId('zero-hidden-indicator')).toBeNull()
  expect(screen.getByText('0')).toBeOnTheScreen()
  expect(screen.getByText('New')).toBeOnTheScreen()
  expect(screen.getByText('-2')).toBeOnTheScreen()
  expect(screen.getByTestId('invalid-max-indicator')).toBeOnTheScreen()
  expect(screen.getByTestId('custom-text-indicator').props.accessibilityLabel).toBe('New')
})

it('hides an empty standalone badge and keeps a wrapper child', async () => {
  await render(
    <>
      <Badge testID="empty" count={0} />
      <Badge testID="wrapped-empty" count={0}>
        <Text>Still here</Text>
      </Badge>
      <Badge testID="standalone" text="Live" />
    </>,
  )

  expect(screen.queryByTestId('empty')).toBeNull()
  expect(screen.getByText('Still here')).toBeOnTheScreen()
  expect(screen.queryByTestId('wrapped-empty-indicator')).toBeNull()
  expect(screen.getByTestId('standalone-indicator')).toBeOnTheScreen()
  expect(styleOf('standalone-indicator')).toMatchObject({ alignSelf: 'flex-start' })
})

it('applies custom color, border, offset and measured anchoring', async () => {
  await render(
    <Badge testID="badge" count={3} color="#7c3aed" bordered offset={[4, -2]}>
      <Text>Anchor</Text>
    </Badge>,
  )

  const indicator = screen.getByTestId('badge-indicator')
  expect(indicator.props.className).toContain('border')
  expect(styleOf('badge-indicator')).toMatchObject({
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#7c3aed',
    transform: [{ translateX: 14 }, { translateY: -12 }],
  })

  await act(async () => {
    indicator.props.onLayout?.({
      nativeEvent: { layout: { x: 0, y: 0, width: 32, height: 20 } },
    })
  })
  expect(styleOf('badge-indicator').transform).toEqual([{ translateX: 20 }, { translateY: -12 }])
})

it('forwards View props and ref and preserves semantic style precedence', async () => {
  const ref = createRef<ComponentRef<typeof View>>()
  const onLayout = jest.fn()
  const rootStyle = { opacity: 0.5, backgroundColor: '#0000ff' }
  await render(
    <Badge
      ref={ref}
      testID="root"
      onLayout={onLayout}
      classNames={{ root: 'items-center', indicator: 'shadow-sm' }}
      className="items-end"
      styles={{
        root: { opacity: 0.25, backgroundColor: '#ff0000' },
        indicator: { backgroundColor: '#00ff00' },
        content: { letterSpacing: 1 },
      }}
      style={rootStyle}
      count={2}
    />,
  )

  const root = screen.getByTestId('root')
  expect(root.props.className).toBe('relative self-start items-end')
  expect(StyleSheet.flatten(root.props.style)).toMatchObject(rootStyle)
  expect(root.props.onLayout).toBe(onLayout)
  expect(ref.current).not.toBeNull()
  expect(styleOf('root-indicator').backgroundColor).toBe('#00ff00')
  expect(screen.getByText('2').props.style).toMatchObject({ letterSpacing: 1 })
})

it('exposes text accessibility for count and custom content', async () => {
  await render(
    <>
      <Badge count={7} />
      <Badge text="Unread" />
      <Badge dot />
    </>,
  )

  expect(screen.getByRole('text', { name: '7' })).toBeOnTheScreen()
  expect(screen.getByRole('text', { name: 'Unread' })).toBeOnTheScreen()
  expect(screen.getByRole('text', { name: 'Notification' })).toBeOnTheScreen()
})

it('bounds badge text and preserves the capsule size under internal scaling', async () => {
  await render(
    <TsukiProvider theme={{ typography: { fontScale: 2 } }}>
      <Badge testID="scaled-badge" count={8} />
    </TsukiProvider>,
  )

  expect(screen.getByTestId('scaled-badge-indicator').props.className).toContain('h-4')
  expect(screen.getByTestId('scaled-badge-indicator').props.className).toContain('min-w-4')
  expect(screen.getByText('8').props.maxFontSizeMultiplier).toBe(1.2)
  expect(screen.getByText('8').props.className).toContain('text-tsuki-badge-font-size')
})
