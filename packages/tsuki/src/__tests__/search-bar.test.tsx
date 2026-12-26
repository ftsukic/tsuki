import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { createRef, useState } from 'react'
import { StyleSheet, Text, TextInput } from 'react-native'
import { ConfigProvider, Input, SearchBar, serializeTheme, TsukiProvider, useTsukiTheme } from '..'
import type { SearchBarRef } from '..'

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  // RNTL v14 returns a Promise here; await it so event-driven state has committed before assertions.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(target)
}

it('renders the native search field and default search prefix', async () => {
  await render(<SearchBar testID="search" placeholder="Search contacts" />)

  expect(screen.getByPlaceholderText('Search contacts').props.accessibilityRole).toBe('search')
  expect(screen.getByTestId('search-prefix')).toBeTruthy()
  expect(screen.getByTestId('search-container')).toBeTruthy()
})

it('uses dark semantic colors and lets input styles and placeholderTextColor override them', async () => {
  await render(
    <TsukiProvider scheme="dark">
      <Input testID="dark-input" placeholder="Search" />
      <Input
        testID="custom-dark-input"
        placeholder="Custom search"
        placeholderTextColor="#345678"
      />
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
  expect(screen.getByTestId('dark-input').props.placeholderTextColor).toBe('#A9AEB8')
  expect(screen.getByTestId('custom-dark-input').props.placeholderTextColor).toBe('#345678')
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

  await press(screen.getByTestId('search-clear'))

  await waitFor(() => expect(screen.getByTestId('search').props.value).toBe(''))
  expect(onChange).toHaveBeenLastCalledWith('')
  expect(onChangeText).toHaveBeenLastCalledWith('')
  expect(onClear).toHaveBeenCalledTimes(1)
  expect(screen.queryByTestId('search-clear')).toBeNull()
})

it('uses the provider clear icon unless an explicit clearIcon prop is provided', async () => {
  await render(
    <ConfigProvider
      theme={{
        components: {
          SearchBar: { clearIcon: <Text testID="provider-clear-icon">Provider icon</Text> },
        },
      }}
    >
      <SearchBar testID="provider" defaultValue="Ada" />
      <SearchBar
        testID="explicit"
        defaultValue="Ada"
        clearIcon={<Text testID="explicit-clear-icon">Explicit icon</Text>}
      />
    </ConfigProvider>,
  )

  expect(screen.getAllByTestId('provider-clear-icon')).toHaveLength(1)
  expect(screen.getByTestId('explicit-clear-icon')).toBeTruthy()
  expect(screen.getByTestId('provider-clear').props).toMatchObject({
    accessibilityRole: 'button',
    accessibilityLabel: '清除输入',
  })
  await press(screen.getByTestId('explicit-clear'))
  await waitFor(() => expect(screen.getByTestId('explicit').props.value).toBe(''))
})

it('does not serialize the SearchBar clear icon theme node as a CSS variable', async () => {
  let variables: ReturnType<typeof serializeTheme> | undefined
  function CaptureThemeVariables() {
    variables = serializeTheme(useTsukiTheme())
    return null
  }

  await render(
    <ConfigProvider
      theme={{
        components: {
          SearchBar: { clearIcon: <Text testID="provider-clear-icon">Provider icon</Text> },
        },
      }}
    >
      <CaptureThemeVariables />
    </ConfigProvider>,
  )

  expect(variables).not.toHaveProperty('--tsuki-searchbar-clear-icon')
})

it('renders a cancel action and calls onCancel', async () => {
  const onCancel = jest.fn()
  await render(<SearchBar testID="search" showCancel cancelText="Back" onCancel={onCancel} />)

  expect(screen.getByText('Back')).toBeTruthy()
  await press(screen.getByTestId('search-cancel'))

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

it('renders left-aligned readOnly text and sends presses to onPress', async () => {
  const onPress = jest.fn()
  await render(
    <>
      <SearchBar
        testID="search"
        value="Saved query"
        readOnly
        onPress={onPress}
        accessibilityLabel="Open search"
        styles={{ input: { color: '#456789' } }}
      />
      <SearchBar
        testID="readonly-placeholder"
        readOnly
        placeholder="Find a contact"
        placeholderTextColor="#123456"
        styles={{ input: { color: '#456789' } }}
      />
    </>,
  )
  const text = screen.getByTestId('search')
  const content = screen.getByTestId('search-content')

  expect(text.props.numberOfLines).toBe(1)
  expect(text.props.ellipsizeMode).toBe('tail')
  expect(StyleSheet.flatten(text.props.style)).toMatchObject({
    color: '#456789',
    textAlign: 'left',
  })
  const placeholderText = screen.getByTestId('readonly-placeholder')
  expect(placeholderText.props.numberOfLines).toBe(1)
  expect(placeholderText.props.ellipsizeMode).toBe('tail')
  expect(StyleSheet.flatten(placeholderText.props.style)).toMatchObject({
    color: '#123456',
    textAlign: 'left',
  })
  expect(content.props.accessibilityRole).toBe('button')
  expect(content.props.accessibilityLabel).toBe('Open search')
  await press(content)

  expect(onPress).toHaveBeenCalledTimes(1)
})

it('marks readOnly text, content, and actions as disabled', async () => {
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

  expect(screen.getByTestId('search').props.numberOfLines).toBe(1)
  expect(screen.getByTestId('search-content').props.accessibilityState.disabled).toBe(true)
  expect(screen.getByTestId('search-clear').props.accessibilityState.disabled).toBe(true)
  expect(screen.getByTestId('search-cancel').props.accessibilityState.disabled).toBe(true)
  await press(screen.getByTestId('search-content'))
  await press(screen.getByTestId('search-cancel'))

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
    <TsukiProvider theme={{ singleLineTextInput: { Component: TextInput, mode: 'rn-text-input' } }}>
      <SearchBar
        testID="search"
        shape="round"
        className="bg-blue-500"
        classNames={{ root: 'w-80', container: 'px-8', input: 'text-lg' }}
        styles={{ root: semanticRootStyle, container: containerStyle, input: inputStyle }}
        style={style}
      />
    </TsukiProvider>,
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

it('renders a lightweight centered read-only capsule without a text input or clear action', async () => {
  const onPress = jest.fn()
  const view = await render(
    <SearchBar
      testID="pill"
      shape="round"
      readOnly
      align="center"
      placeholder="搜索联系人、群聊或消息"
      placeholderTextColor="#345678"
      onPress={onPress}
    />,
  )
  expect(screen.queryByTestId('pill')).toBeNull()
  expect(screen.queryByTestId('pill-clear')).toBeNull()
  const content = screen.getByTestId('pill-content')
  expect(content.props.accessibilityRole).toBe('button')
  expect(content.props.className).toContain('justify-center')
  expect(StyleSheet.flatten(content.props.style)).toMatchObject({
    justifyContent: 'center',
  })
  expect(screen.getByText('搜索联系人、群聊或消息')).toBeOnTheScreen()
  await press(content)
  expect(onPress).toHaveBeenCalledTimes(1)

  const text = screen.getByTestId('pill-text')
  expect(text.props.className).not.toContain('flex-1')
  expect(text.props.className).not.toContain('h-full')
  expect(text.props.className).toContain('shrink')
  expect(text.props.numberOfLines).toBe(1)
  expect(text.props.ellipsizeMode).toBe('tail')
  expect(StyleSheet.flatten(text.props.style)).toMatchObject({
    flexShrink: 1,
    textAlign: 'center',
    color: '#345678',
  })
  expect(screen.getByTestId('pill-prefix')).toBeTruthy()

  await view.rerender(
    <SearchBar
      testID="pill"
      shape="round"
      readOnly
      align="center"
      value="Saved query"
      placeholder="搜索联系人、群聊或消息"
      classNames={{ input: 'custom-pill-input' }}
      onPress={onPress}
    />,
  )
  expect(screen.getByText('Saved query')).toBeOnTheScreen()
  expect(screen.queryByText('搜索联系人、群聊或消息')).toBeNull()
  expect(StyleSheet.flatten(screen.getByTestId('pill-text').props.style)).toMatchObject({
    color: '#1D2129',
    flexShrink: 1,
    textAlign: 'center',
  })
  expect(screen.getByTestId('pill-text').props.className).toContain('custom-pill-input')
  expect(screen.getByTestId('pill-text').props.className).not.toContain('flex-1')
  expect(screen.getByTestId('pill-text').props.className).not.toContain('h-full')
})

it('centers editable input text for align=center unless textAlign is explicitly provided', async () => {
  await render(
    <>
      <SearchBar testID="centered" align="center" placeholder="Search" />
      <SearchBar testID="left" align="center" textAlign="left" placeholder="Search" />
      <SearchBar testID="default" placeholder="Search" />
    </>,
  )
  const centered = screen.getByTestId('centered')
  expect(centered.props.textAlign).toBe('center')
  expect(StyleSheet.flatten(centered.props.style)).toMatchObject({ textAlign: 'center' })
  expect(screen.getByTestId('left').props.textAlign).toBe('left')
  expect(StyleSheet.flatten(screen.getByTestId('left').props.style)).toMatchObject({
    textAlign: 'left',
  })
  expect(screen.getByTestId('default').props.textAlign).toBeUndefined()
  expect(screen.getByTestId('default-content').props.className).not.toContain('justify-center')
})

it('disables the clear button in read-only mode and blocks clearing', async () => {
  const onChange = jest.fn()
  const onClear = jest.fn()
  await render(
    <SearchBar
      testID="readonly"
      readOnly
      defaultValue="Saved query"
      onChange={onChange}
      onClear={onClear}
    />,
  )
  const clear = screen.getByTestId('readonly-clear')
  expect(clear.props.accessibilityState).toMatchObject({ disabled: true })
  await press(clear)
  expect(onClear).not.toHaveBeenCalled()
  expect(onChange).not.toHaveBeenCalled()
})
