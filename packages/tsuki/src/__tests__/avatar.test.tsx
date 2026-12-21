import { act, render, screen } from '@testing-library/react-native'
import { StyleSheet, Text } from 'react-native'
import type { JsonElement, JsonNode } from 'test-renderer'
import type { AvatarImageRenderProps } from '../avatar'
import { Avatar, AvatarGroup, TsukiProvider } from '..'

function findNode(node: JsonNode | null, type: string): JsonElement | undefined {
  if (node === null || typeof node === 'string') return undefined
  if (node.type === type) return node
  for (const child of node.children) {
    const found = findNode(child, type)
    if (found) return found
  }
  return undefined
}

describe('Avatar', () => {
  it('renders named and numeric sizes, shapes, image source aliases, and accessibility semantics', async () => {
    await render(
      <>
        <Avatar testID="small" size="small" shape="square" text="AL" alt="Alice" />
        <Avatar
          testID="custom"
          size={48}
          shape="circle"
          source={{ uri: 'https://example.com/a.png' }}
        />
      </>,
    )

    expect(StyleSheet.flatten(screen.getByTestId('small').props.style)).toMatchObject({
      width: 28,
      height: 28,
      borderRadius: 4,
    })
    expect(StyleSheet.flatten(screen.getByTestId('custom').props.style)).toMatchObject({
      width: 48,
      height: 48,
      borderRadius: 24,
    })
    expect(screen.getByRole('image', { name: 'Alice' })).toBeTruthy()
    expect(screen.getByTestId('custom').props.accessibilityRole).toBe('image')
  })

  it('renders the React Native Image by default with normalized source and image styles', async () => {
    const view = await render(
      <Avatar
        alt="Alice"
        src="https://example.com/a.png"
        styles={{ image: { opacity: 0.7 } }}
        classNames={{ image: 'rounded-full' }}
      />,
    )

    const image = findNode(view.toJSON(), 'Image')
    expect(image?.props.source).toEqual({ uri: 'https://example.com/a.png' })
    expect(image?.props.resizeMode).toBe('cover')
    expect(image?.props.accessibilityLabel).toBe('Alice')
    expect(image?.props.className).toContain('rounded-full')
    expect(StyleSheet.flatten(image?.props.style)).toMatchObject({
      width: '100%',
      height: '100%',
      opacity: 0.7,
    })
    expect(typeof image?.props.onError).toBe('function')
  })

  it('passes normalized image props to renderImage and shows fallback after an image error', async () => {
    const onError = jest.fn()
    let receivedProps: AvatarImageRenderProps | undefined
    const renderImage = jest.fn((props: AvatarImageRenderProps) => {
      receivedProps = props
      return <Text testID="custom-image">Custom image</Text>
    })
    await render(
      <AvatarGroup>
        <Avatar
          alt="Alice"
          src="https://example.com/a.png"
          onError={onError}
          fallback="Guest"
          styles={{ image: { opacity: 0.7 } }}
          classNames={{ image: 'rounded-full' }}
          renderImage={renderImage}
        />
      </AvatarGroup>,
    )

    expect(screen.getByTestId('custom-image')).toBeTruthy()
    const props = receivedProps
    if (!props) throw new Error('renderImage was not called')
    expect(props.source).toEqual({ uri: 'https://example.com/a.png' })
    expect(props.resizeMode).toBe('cover')
    expect(props.accessibilityLabel).toBe('Alice')
    expect(props.className).toContain('rounded-full')
    expect(StyleSheet.flatten(props.style)).toMatchObject({
      width: '100%',
      height: '100%',
      opacity: 0.7,
    })

    await act(async () =>
      props.onError({ nativeEvent: { error: 'failed' } } as Parameters<typeof props.onError>[0]),
    )
    expect(onError).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('custom-image')).toBeNull()
    expect(screen.getByText('Guest')).toBeTruthy()
  })

  it('calls onError and shows custom fallback after an image error', async () => {
    const onError = jest.fn()
    const view = await render(
      <Avatar
        testID="avatar"
        src="https://example.com/broken.png"
        onError={onError}
        fallback="Guest"
        text="AL"
      >
        <Text>Child</Text>
      </Avatar>,
    )

    const image = findNode(view.toJSON(), 'Image')
    if (!image) throw new Error('Avatar Image was not rendered')
    await act(async () => image.props.onError({ nativeEvent: { error: 'failed' } }))
    expect(onError).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('avatar')).toBeTruthy()
    expect(screen.getByText('Guest')).toBeTruthy()
    expect(screen.queryByText('Child')).toBeNull()
  })

  it('prefers icon over text and children when no image is available', async () => {
    await render(
      <Avatar icon={<Text>Icon</Text>} text="AL">
        <Text>Child</Text>
      </Avatar>,
    )
    expect(screen.getByText('Icon')).toBeTruthy()
    expect(screen.queryByText('AL')).toBeNull()
    expect(screen.queryByText('Child')).toBeNull()
  })

  it('renders fallback and respects semantic style and class precedence', async () => {
    await render(
      <Avatar
        testID="styled"
        fallback="Guest"
        styles={{ root: { opacity: 0.4 }, text: { fontWeight: '700' } }}
        style={{ opacity: 0.8, borderRadius: 9 }}
        classNames={{ root: 'bg-red-500' }}
        className="opacity-100"
        accessibilityLabel="Profile image"
      />,
    )
    expect(screen.getByLabelText('Profile image')).toBeTruthy()
    expect(StyleSheet.flatten(screen.getByTestId('styled').props.style)).toMatchObject({
      opacity: 0.8,
      borderRadius: 9,
    })
    expect(screen.getByTestId('styled').props.className).toContain('opacity-100')
    expect(screen.getByText('Guest')).toBeTruthy()
  })

  it('uses Avatar theme tokens and semantic colors in the dark scheme', async () => {
    await render(
      <TsukiProvider scheme="dark" theme={{ components: { Avatar: { sizeMedium: 36 } } }}>
        <Avatar testID="dark-avatar" text="AL" />
      </TsukiProvider>,
    )
    expect(StyleSheet.flatten(screen.getByTestId('dark-avatar').props.style)).toMatchObject({
      width: 36,
      height: 36,
      backgroundColor: '#3D3D40',
    })
  })

  it('keeps avatar dimensions and generated letters bounded under internal scaling', async () => {
    await render(
      <TsukiProvider theme={{ typography: { fontScale: 2 } }}>
        <Avatar testID="scaled-avatar" size="small" text="A" />
      </TsukiProvider>,
    )

    expect(StyleSheet.flatten(screen.getByTestId('scaled-avatar').props.style)).toMatchObject({
      width: 28,
      height: 28,
    })
    expect(screen.getByText('A').props.maxFontSizeMultiplier).toBe(1.2)
    expect(StyleSheet.flatten(screen.getByText('A').props.style).fontSize).toBe(12)
  })
})

describe('AvatarGroup', () => {
  it('limits visible avatars, inherits group props, and applies overlap', async () => {
    await render(
      <AvatarGroup testID="group" maxCount={2} size="large" shape="square" overlap={12}>
        <Avatar testID="first" text="A" />
        <Avatar testID="second" text="B" />
        <Avatar testID="third" text="C" />
      </AvatarGroup>,
    )

    expect(StyleSheet.flatten(screen.getByTestId('first').props.style)).toMatchObject({
      width: 44,
      height: 44,
      borderRadius: 4,
      marginLeft: 0,
    })
    expect(StyleSheet.flatten(screen.getByTestId('second').props.style).marginLeft).toBe(-12)
    expect(screen.queryByTestId('third')).toBeNull()
    expect(screen.getByLabelText('1 more avatars')).toBeTruthy()
    expect(screen.getByText('+1')).toBeTruthy()
  })

  it('uses renderExtra for overflow and accepts a zero maxCount', async () => {
    const renderExtra = jest.fn((count: number) => <Text>and {count} others</Text>)
    await render(
      <AvatarGroup maxCount={0} renderExtra={renderExtra}>
        <Avatar text="A" />
        <Avatar text="B" />
      </AvatarGroup>,
    )
    expect(renderExtra).toHaveBeenCalledWith(2)
    expect(screen.getByText('and 2 others')).toBeTruthy()
    expect(screen.queryByText('A')).toBeNull()
  })
})
