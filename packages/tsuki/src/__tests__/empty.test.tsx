import { render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ConfigProvider, TsukiProvider } from '../theme'
import { Empty } from '../empty'

function styleOf(id: string) {
  return StyleSheet.flatten(screen.getByTestId(id).props.style)
}

it.each(['default', 'search', 'network', 'error'] as const)(
  'renders the built-in %s preset and exposes its optional image label',
  async (image) => {
    await render(<Empty image={image} imageAccessibilityLabel={`${image} empty state`} />)
    expect(screen.getByRole('image', { name: `${image} empty state` })).toBeOnTheScreen()
  },
)

it('renders a custom image and preserves its own accessibility semantics', async () => {
  await render(
    <Empty
      imageAccessibilityLabel="Ignored for custom nodes"
      image={<View accessible accessibilityRole="image" accessibilityLabel="Custom artwork" />}
    />,
  )
  expect(screen.getByRole('image', { name: 'Custom artwork' })).toBeOnTheScreen()
  expect(screen.queryByLabelText('Ignored for custom nodes')).toBeNull()
})

it('hides the image when image is null', async () => {
  await render(<Empty image={null} title="No image" />)
  expect(screen.getByText('No image')).toBeOnTheScreen()
  expect(screen.queryByRole('image')).toBeNull()
})

it('renders title, description, action children, and forwards root props and ref', async () => {
  const onLayout = jest.fn()
  const ref = createRef<ComponentRef<typeof View>>()
  await render(
    <Empty
      ref={ref}
      testID="empty"
      title="Nothing here"
      description="Add an item to get started."
      onLayout={onLayout}
    >
      <Text accessibilityRole="button">Add item</Text>
    </Empty>,
  )

  expect(screen.getByRole('header', { name: 'Nothing here' })).toBeOnTheScreen()
  expect(screen.getByText('Add an item to get started.')).toBeOnTheScreen()
  expect(screen.getByRole('button', { name: 'Add item' })).toBeOnTheScreen()
  expect(screen.getByTestId('empty').props.onLayout).toBe(onLayout)
  expect(ref.current).not.toBeNull()
})

it('uses semantic class names and gives the root style precedence over styles.root', async () => {
  await render(
    <Empty
      testID="empty"
      title="No results"
      description="Try again."
      className="px-4"
      classNames={{ root: 'p-2', title: 'text-red-500', image: 'mb-2' }}
      styles={{ root: { paddingVertical: 8 }, title: { fontSize: 20 }, image: { width: 80 } }}
      style={{ paddingVertical: 16 }}
    />,
  )

  expect(screen.getByTestId('empty').props.className).toContain('px-4')
  expect(styleOf('empty').paddingVertical).toBe(16)
  expect(screen.getByRole('header', { name: 'No results' }).props.className).toBe(
    'text-center text-lg font-semibold text-red-500',
  )
  expect(
    StyleSheet.flatten(screen.getByRole('header', { name: 'No results' }).props.style).fontSize,
  ).toBe(20)
})

it('applies themed muted color and lets a semantic description style override it', async () => {
  await render(
    <TsukiProvider scheme="dark">
      <ConfigProvider theme={{ semantic: { colorMuted: '#abcdef' } }}>
        <Empty
          description="Dark themed description"
          styles={{ description: { color: '#123456' } }}
        />
      </ConfigProvider>
    </TsukiProvider>,
  )

  expect(StyleSheet.flatten(screen.getByText('Dark themed description').props.style)).toMatchObject(
    {
      color: '#123456',
    },
  )
})

it('allows a theme semantic override to style the description when no slot style is given', async () => {
  await render(
    <ConfigProvider theme={{ semantic: { colorMuted: '#abcdef' } }}>
      <Empty description="Themed description" />
    </ConfigProvider>,
  )
  expect(StyleSheet.flatten(screen.getByText('Themed description').props.style)).toMatchObject({
    color: '#abcdef',
  })
})
