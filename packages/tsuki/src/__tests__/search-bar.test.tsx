import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { createRef, useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { ConfigProvider, SearchBar, TsukiProvider } from '..'
import type { SearchBarRef } from '..'

it('renders the native search field and default search prefix', async () => {
  await render(<SearchBar testID="search" placeholder="Search contacts" />)

  expect(screen.getByPlaceholderText('Search contacts').props.accessibilityRole).toBe('search')
  expect(screen.getByTestId('search-prefix')).toBeTruthy()
  expect(screen.getByTestId('search-container')).toBeTruthy()
})

it('uses dark semantic colors and lets input styles and placeholderTextColor override them', async () => {
  await render(
    <TsukiProvider scheme="dark">
      <SearchBar testID="dark-search" placeholder="Search" />
      <SearchBar
        testID="custom-dark-search"
        placeholder="Custom search"
        placeholderTextColor="#345678"
        styles={{ input: { color: '#456789' } }}
      />
    </TsukiProvider>,
  )

  const input = screen.getByTestId('dark-search')
  const customInput = screen.getByTestId('custom-dark-search')
  expect(StyleSheet.flatten(input.props.style)).toMatchObject({ color: '#F2F3F5' })
  expect(input.props.placeholderTextColor).toBe('#A9AEB8')
  expect(StyleSheet.flatten(customInput.props.style)).toMatchObject({ color: '#456789' })
  expect(customInput.props.placeholderTextColor).toBe('#345678')
})

it('updates a controlled value through onChange', async () => {
  function ControlledSearch() {
    const [value, setValue] = useState('Alice')
    return <SearchBar testID="search" value={value} onChange={setValue} />
  }

  await render(<ControlledSearch />)
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.changeText(screen.getByTestId('search'), 'Bob')

  expect(screen.getByTestId('search').props.value).toBe('Bob')
})

it('manages defaultValue and forwards the native onChangeText callback', async () => {
  const onChange = jest.fn()
  const onChangeText = jest.fn()
  await render(
    <SearchBar
      testID="search"
      defaultValue="Alice"
      onChange={onChange}
      onChangeText={onChangeText}
    />,
  )

  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.changeText(screen.getByTestId('search'), 'Bob')

  expect(screen.getByTestId('search').props.value).toBe('Bob')
  expect(onChange).toHaveBeenCalledWith('Bob')
  expect(onChangeText).toHaveBeenCalledWith('Bob')
})

it('clears the value and calls onChange, onChangeText, and onClear', async () => {
  const onChange = jest.fn()
  const onChangeText = jest.fn()
  const onClear = jest.fn()
  await render(
    <SearchBar
      testID="search"
      defaultValue="Alice"
      onChange={onChange}
      onChangeText={onChangeText}
      onClear={onClear}
    />,
  )

  fireEvent.press(screen.getByTestId('search-clear'))

  await waitFor(() => expect(screen.getByTestId('search').props.value).toBe(''))
  expect(onChange).toHaveBeenLastCalledWith('')
  expect(onChangeText).toHaveBeenLastCalledWith('')
  expect(onClear).toHaveBeenCalledTimes(1)
  expect(screen.queryByTestId('search-clear')).toBeNull()
})

it('renders a cancel action and calls onCancel', async () => {
  const onCancel = jest.fn()
  await render(<SearchBar testID="search" showCancel cancelText="Back" onCancel={onCancel} />)

  expect(screen.getByText('Back')).toBeTruthy()
  fireEvent.press(screen.getByTestId('search-cancel'))

  expect(onCancel).toHaveBeenCalledTimes(1)
})

it('submits the latest text and preserves onSubmitEditing', async () => {
  const onSubmit = jest.fn()
  const onSubmitEditing = jest.fn()
  await render(<SearchBar testID="search" onSubmit={onSubmit} onSubmitEditing={onSubmitEditing} />)
  const input = screen.getByTestId('search')

  expect(input.props.returnKeyType).toBe('search')
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.changeText(input, 'Ada')
  fireEvent(input, 'submitEditing', { nativeEvent: { text: 'Ada' } })

  expect(onSubmit).toHaveBeenCalledWith('Ada')
  expect(onSubmitEditing).toHaveBeenCalledTimes(1)
})

it('keeps readOnly fields non-editable and sends presses to onPress', async () => {
  const onPress = jest.fn()
  await render(
    <SearchBar
      testID="search"
      value="Saved query"
      readOnly
      onPress={onPress}
      accessibilityLabel="Open search"
    />,
  )
  const input = screen.getByTestId('search')
  const content = screen.getByTestId('search-content')

  expect(input.props.editable).toBe(false)
  expect(input.props.pointerEvents).toBe('none')
  expect(input.props.accessible).toBe(false)
  expect(content.props.accessibilityRole).toBe('button')
  expect(content.props.accessibilityLabel).toBe('Open search')
  fireEvent.press(content)

  expect(onPress).toHaveBeenCalledTimes(1)
})

it('marks disabled fields and actions as disabled', async () => {
  const onPress = jest.fn()
  const onCancel = jest.fn()
  await render(
    <SearchBar
      testID="search"
      defaultValue="Saved query"
      readOnly
      disabled
      showCancel
      onPress={onPress}
      onCancel={onCancel}
    />,
  )

  expect(screen.getByTestId('search').props.editable).toBe(false)
  expect(screen.getByTestId('search').props.accessibilityState.disabled).toBe(true)
  expect(screen.getByTestId('search-content').props.accessibilityState.disabled).toBe(true)
  expect(screen.getByTestId('search-clear').props.accessibilityState.disabled).toBe(true)
  expect(screen.getByTestId('search-cancel').props.accessibilityState.disabled).toBe(true)
  fireEvent.press(screen.getByTestId('search-content'))
  fireEvent.press(screen.getByTestId('search-cancel'))

  expect(onPress).not.toHaveBeenCalled()
  expect(onCancel).not.toHaveBeenCalled()
})

it('exposes focus, blur, and clear through SearchBarRef', async () => {
  const ref = createRef<SearchBarRef>()
  const onChange = jest.fn()
  const onClear = jest.fn()
  await render(<SearchBar ref={ref} defaultValue="Alice" onChange={onChange} onClear={onClear} />)

  expect(ref.current).toMatchObject({
    focus: expect.any(Function),
    blur: expect.any(Function),
    clear: expect.any(Function),
  })
  await act(async () => {
    ref.current?.focus()
    ref.current?.blur()
    ref.current?.clear()
  })

  expect(onChange).toHaveBeenLastCalledWith('')
  expect(onClear).toHaveBeenCalledTimes(1)
})

it('supports shape, custom prefix and suffix, and Input theme dimensions', async () => {
  await render(
    <ConfigProvider theme={{ components: { Input: { height: 52, borderRadius: 6 } } }}>
      <SearchBar
        testID="square"
        shape="square"
        prefix={<Text testID="custom-prefix">SKU</Text>}
        suffix={<Text testID="custom-suffix">items</Text>}
      />
      <SearchBar testID="round" shape="round" prefix={null} />
    </ConfigProvider>,
  )
  const squareContainer = StyleSheet.flatten(screen.getByTestId('square-container').props.style)
  const roundContainer = StyleSheet.flatten(screen.getByTestId('round-container').props.style)

  expect(squareContainer).toMatchObject({ height: 36, borderRadius: 6 })
  expect(roundContainer).toMatchObject({ height: 36, borderRadius: 18 })
  expect(screen.getByTestId('custom-prefix')).toBeTruthy()
  expect(screen.getByTestId('custom-suffix')).toBeTruthy()
  expect(screen.queryByTestId('round-prefix')).toBeNull()
})

it('applies class names and semantic styles with style taking final root precedence', async () => {
  const semanticRootStyle = { backgroundColor: '#112233' }
  const style = { backgroundColor: '#445566' }
  const containerStyle = { height: 48, borderRadius: 4, backgroundColor: '#778899' }
  const inputStyle = { fontSize: 18 }
  await render(
    <SearchBar
      testID="search"
      shape="round"
      className="bg-blue-500"
      classNames={{ root: 'w-80', container: 'px-8', input: 'text-lg' }}
      styles={{ root: semanticRootStyle, container: containerStyle, input: inputStyle }}
      style={style}
    />,
  )
  const root = screen.getByTestId('search-root')
  const container = screen.getByTestId('search-container')
  const input = screen.getByTestId('search')

  expect(root.props.className).toContain('w-80')
  expect(root.props.className).toContain('bg-blue-500')
  expect(StyleSheet.flatten(root.props.style).backgroundColor).toBe('#445566')
  expect(StyleSheet.flatten(container.props.style)).toMatchObject(containerStyle)
  expect(container.props.className).toContain('px-8')
  expect(input.props.className).toContain('text-lg')
  expect(StyleSheet.flatten(input.props.style)).toMatchObject({
    color: '#1D2129',
    ...inputStyle,
  })
})

it('preserves accessibility labels and reports search, clear, and disabled semantics', async () => {
  await render(
    <>
      <SearchBar
        testID="search"
        accessibilityLabel="Search products"
        accessibilityHint="Enter a product name"
        defaultValue="Tea"
      />
      <SearchBar testID="disabled" disabled accessibilityLabel="Unavailable search" />
    </>,
  )

  expect(screen.getByTestId('search').props).toMatchObject({
    accessibilityRole: 'search',
    accessibilityLabel: 'Search products',
    accessibilityHint: 'Enter a product name',
    accessibilityState: { disabled: false },
  })
  expect(screen.getByTestId('search-clear').props).toMatchObject({
    accessibilityRole: 'button',
    accessibilityLabel: '清除输入',
  })
  expect(screen.getByTestId('disabled').props.accessibilityState.disabled).toBe(true)
})
