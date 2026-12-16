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

it('renders each preset as an SVG with an independent set of gradient IDs', async () => {
  await render(
    <View>
      <Empty testID="empty-default" image="default" />
      <Empty testID="empty-search" image="search" />
      <Empty testID="empty-network" image="network" />
      <Empty testID="empty-error" image="error" />
    </View>,
  )

  const gradientIds = ['default', 'search', 'network', 'error'].flatMap((preset) =>
    screen
      .getByTestId(`empty-${preset}`)
      .queryAll((node) => typeof node.props.name === 'string')
      .map((gradient) => gradient.props.name as string),
  )
  expect(gradientIds).toHaveLength(20)
  expect(new Set(gradientIds).size).toBe(gradientIds.length)
})

it('sizes the image slot from a number or a width and height tuple', async () => {
  await render(
    <View>
      <Empty testID="square" image="default" imageSize={96} />
      <Empty testID="landscape" image="search" imageSize={[160, 120]} />
      <Empty
        testID="custom-sized"
        image="default"
        imageSize={96}
        classNames={{ image: 'w-20 h-16' }}
      />
      <Empty
        testID="style-sized"
        image="default"
        imageSize={96}
        styles={{ image: { width: 80 } }}
      />
    </View>,
  )

  const findImageContainer = (testID: string) =>
    screen
      .getByTestId(testID)
      .queryAll(
        (node) =>
          node.props.style !== undefined &&
          StyleSheet.flatten(node.props.style).width !== undefined,
      )[0]
  expect(StyleSheet.flatten(findImageContainer('square')?.props.style)).toMatchObject({
    width: 96,
    height: 96,
  })
  expect(StyleSheet.flatten(findImageContainer('landscape')?.props.style)).toMatchObject({
    width: 160,
    height: 120,
  })
  const customSizedImage = screen
    .getByTestId('custom-sized')
    .queryAll(
      (node) => typeof node.props.className === 'string' && node.props.className.includes('w-20'),
    )[0]
  expect(customSizedImage.props.className).toContain('h-16')
  expect(StyleSheet.flatten(customSizedImage.props.style).width).toBeUndefined()
  expect(StyleSheet.flatten(findImageContainer('style-sized')?.props.style).width).toBe(80)
})

it.each([
  ['remote URL', 'https://example.com/empty.png', { uri: 'https://example.com/empty.png' }],
  ['data URL', 'data:image/png;base64,AA==', { uri: 'data:image/png;base64,AA==' }],
] as const)('renders an image from a %s', async (_kind, image, source) => {
  await render(<Empty testID="remote-image" image={image} imageSize={[72, 48]} />)
  const imageNode = screen
    .getByTestId('remote-image')
    .queryAll((node) => node.props.resizeMode === 'contain')[0]
  expect(imageNode.props).toMatchObject({ source, resizeMode: 'contain' })
})

it.each([{ uri: 'https://example.com/local.png' }, 1234] as const)(
  'renders an ImageSourcePropType (%p)',
  async (image) => {
    await render(<Empty testID="native-image" image={image} />)
    const imageNode = screen
      .getByTestId('native-image')
      .queryAll((node) => node.props.resizeMode === 'contain')[0]
    expect(imageNode.props.source).toBe(image)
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

it('keeps description spacing natural without a title and forwards accessibility props', async () => {
  await render(
    <Empty
      testID="description-only"
      image="default"
      description="Nothing to show yet."
      accessibilityRole="summary"
      accessibilityLabel="Empty results"
    />,
  )

  expect(screen.getByTestId('description-only').props).toMatchObject({
    accessibilityRole: 'summary',
    accessibilityLabel: 'Empty results',
  })
  expect(screen.getByText('Nothing to show yet.').props.className).not.toContain('mt-2')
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
    'text-center text-tsuki-empty-title-font-size font-semibold text-red-500',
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

it('uses subdued light and dark artwork palettes', async () => {
  await render(
    <View>
      <TsukiProvider scheme="light">
        <Empty testID="light-empty" image="default" />
      </TsukiProvider>
      <TsukiProvider scheme="dark">
        <Empty testID="dark-empty" image="default" />
      </TsukiProvider>
    </View>,
  )

  const getCloudStart = (root: ReturnType<typeof screen.getByTestId>) => {
    const cloud = root
      .queryAll((node) => typeof node.props.name === 'string' && node.props.name.endsWith('-cloud'))
      .at(0)
    return cloud?.props.gradient?.[1]
  }

  expect(getCloudStart(screen.getByTestId('light-empty'))).toBeDefined()
  expect(getCloudStart(screen.getByTestId('dark-empty'))).toBeDefined()
  expect(getCloudStart(screen.getByTestId('light-empty'))).not.toBe(
    getCloudStart(screen.getByTestId('dark-empty')),
  )
})
