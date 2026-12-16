/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { Platform, StyleSheet, Text } from 'react-native'
import { Pressable } from 'react-native'
import { Input, TsukiProvider } from '..'

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

afterEach(() => {
  cleanup()
})

describe('Input defaults and inline stability', () => {
  it('enables clear by default while respecting disabled, read-only, empty, and allowClear=false cases', async () => {
    const onChangeText = jest.fn()
    const onClear = jest.fn()
    await render(
      <>
        <Input
          testID="default-input"
          defaultValue="Ada"
          onChangeText={onChangeText}
          onClear={onClear}
        />
        <Input testID="off-input" defaultValue="Ada" allowClear={false} />
        <Input testID="disabled-input" defaultValue="Ada" disabled />
        <Input testID="readonly-input" defaultValue="Ada" readOnly />
        <Input testID="non-editable-input" defaultValue="Ada" editable={false} />
        <Input testID="empty-input" />
      </>,
    )
    const clear = screen.getByTestId('default-input-clear')
    expect(clear).toBeTruthy()
    await fireEvent.press(clear)
    await waitFor(() => expect(screen.getByTestId('default-input').props.value).toBe(''))
    expect(onChangeText).toHaveBeenCalledWith('')
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.queryByTestId('default-input-clear')).toBeNull()

    expect(screen.queryByTestId('off-input-clear')).toBeNull()
    expect(screen.queryByTestId('disabled-input-clear')).toBeNull()
    expect(screen.queryByTestId('readonly-input-clear')).toBeNull()
    expect(screen.queryByTestId('non-editable-input-clear')).toBeNull()
    expect(screen.queryByTestId('empty-input-clear')).toBeNull()
  })

  it('keeps a stable inline single-line minHeight and bounded clear button size', async () => {
    const originalOs = Object.getOwnPropertyDescriptor(Platform, 'OS')
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      enumerable: originalOs?.enumerable ?? true,
      writable: true,
      value: 'android',
    })
    try {
      await render(
        <>
          <Input testID="inline" bordered={false} defaultValue="Ada" />
          <Input testID="bordered" defaultValue="Ada" />
        </>,
      )
      const inlineInput = screen.getByTestId('inline')
      const inlineRoot = inlineInput.parent
      expect(inlineRoot?.props.className).toContain('w-full flex-row items-center bg-transparent')
      expect(flatten(inlineRoot?.props.style)).toMatchObject({ minHeight: 24 })
      expect(flatten(inlineInput.props.style)).toMatchObject({ minHeight: 24 })
      expect(flatten(inlineInput.props.style).height).toBeUndefined()

      const clear = screen.getByTestId('inline-clear')
      expect(clear.props.className).toContain('min-h-6')
      expect(clear.props.className).toContain('min-w-6')
      expect(clear.props.hitSlop).toBe(6)
      expect(clear.props.className).not.toContain('min-h-7')
      expect(clear.props.className).not.toContain('min-w-7')
      expect(24).toBeLessThanOrEqual(flatten(inlineRoot?.props.style).minHeight as number)

      const borderedInput = screen.getByTestId('bordered')
      expect(flatten(borderedInput.parent?.props.style).minHeight).toBeUndefined()
      expect(borderedInput.parent?.props.className).toContain('h-tsuki-input')
    } finally {
      if (originalOs) Object.defineProperty(Platform, 'OS', originalOs)
    }
  })

  it('scales the inline minHeight with fontScale', async () => {
    await render(
      <TsukiProvider theme={{ typography: { fontScale: 1.5 } }}>
        <Input testID="scaled" bordered={false} defaultValue="Ada" />
      </TsukiProvider>,
    )
    const input = screen.getByTestId('scaled')
    expect(flatten(input.parent?.props.style)).toMatchObject({ minHeight: 36 })
    expect(flatten(input.props.style)).toMatchObject({ minHeight: 36 })
    const clear = screen.getByTestId('scaled-clear')
    expect(clear.props.className).toContain('min-h-6')
    expect(clear.props.className).toContain('min-w-6')
    expect(clear.props.hitSlop).toBe(6)
  })

  it('renders clear and a clickable custom suffix independently with centered accessory containers', async () => {
    const onSuffix = jest.fn()
    const onChangeText = jest.fn()
    const onClear = jest.fn()
    const view = await render(
      <Input
        testID="account"
        defaultValue="alice@example.com"
        prefix={<Text testID="prefix-content">@</Text>}
        suffix={
          <Pressable testID="suffix-trigger" onPress={onSuffix}>
            <Text>v</Text>
          </Pressable>
        }
        onChangeText={onChangeText}
        onClear={onClear}
      />,
    )
    const clear = screen.getByTestId('account-clear')
    const suffixTrigger = screen.getByTestId('suffix-trigger')
    const suffixContainer = suffixTrigger.parent
    expect(suffixContainer?.props.className).toContain('flex-row')
    expect(suffixContainer?.props.className).toContain('items-center')
    expect(suffixContainer?.props.className).toContain('justify-center')
    expect(suffixContainer?.props.className).toContain('shrink-0')
    expect(screen.getByTestId('prefix-content').parent?.props.className).toContain('shrink-0')

    await fireEvent.press(suffixTrigger)
    expect(onSuffix).toHaveBeenCalledTimes(1)
    expect(onClear).not.toHaveBeenCalled()
    expect(onChangeText).not.toHaveBeenCalled()
    expect(clear).toBeTruthy()

    await fireEvent.press(clear)
    await waitFor(() => expect(screen.getByTestId('account').props.value).toBe(''))
    expect(onChangeText).toHaveBeenCalledWith('')
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(onSuffix).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('suffix-trigger')).toBeTruthy()
    expect(view.toJSON()).toBeTruthy()
  })

  it('uses items-start on multiline roots without showCount and a column root with showCount', async () => {
    await render(
      <>
        <Input testID="multi-inline" bordered={false} multiline />
        <Input testID="multi-bordered" multiline />
        <Input testID="multi-count" multiline showCount />
        <Input testID="single" />
      </>,
    )
    const multiInlineRoot = screen.getByTestId('multi-inline').parent
    const multiBorderedRoot = screen.getByTestId('multi-bordered').parent
    expect(multiInlineRoot?.props.className).toContain('items-start')
    expect(multiInlineRoot?.props.className).not.toContain('items-center')
    expect(multiBorderedRoot?.props.className).toContain('items-start')
    expect(multiBorderedRoot?.props.className).not.toContain('items-center')
    const multiCountRoot = screen.getByTestId('multi-count').parent?.parent
    expect(multiCountRoot?.props.className).toContain('flex-col')
    expect(multiCountRoot?.props.className).toContain('items-stretch')
    expect(multiCountRoot?.props.className).toContain('overflow-hidden')
    expect(multiCountRoot?.props.className).not.toContain('items-center')
    expect(screen.getByTestId('single').parent?.props.className).toContain('items-center')
  })

  it('defaults clear off for multiline inputs and enables it only when explicitly requested', async () => {
    await render(
      <>
        <Input testID="single-default" defaultValue="Ada" />
        <Input testID="multi-default" defaultValue="Ada" multiline />
        <Input testID="multi-enabled" defaultValue="Ada" multiline allowClear />
        <Input
          testID="multi-object"
          defaultValue="Ada"
          multiline
          allowClear={{ clearIcon: <Text>X</Text> }}
        />
      </>,
    )
    expect(screen.getByTestId('single-default-clear')).toBeTruthy()
    expect(screen.queryByTestId('multi-default-clear')).toBeNull()
    expect(screen.getByTestId('multi-enabled-clear')).toBeTruthy()
    expect(screen.getByTestId('multi-object-clear')).toBeTruthy()
  })

  it('pins the multiline count outside scrollable content with compact padding', async () => {
    const originalOs = Object.getOwnPropertyDescriptor(Platform, 'OS')
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      enumerable: originalOs?.enumerable ?? true,
      writable: true,
      value: 'android',
    })
    try {
      await render(
        <>
          <Input
            testID="multi-count"
            className="h-[120px]"
            defaultValue={'line1\nline2'}
            maxLength={200}
            multiline
            showCount
          />
          <Input testID="multi-no-scroll" multiline scrollEnabled={false} />
          <Input
            testID="multi-custom-padding"
            multiline
            styles={{ input: { paddingLeft: 8, paddingRight: 10 } }}
          />
        </>,
      )
      const input = screen.getByTestId('multi-count')
      const inputArea = input.parent
      const root = inputArea?.parent
      expect(root?.props.className).toContain('flex-col')
      expect(root?.props.className).toContain('items-stretch')
      expect(root?.props.className).toContain('overflow-hidden')
      expect(inputArea?.props.className).toContain('flex-row')
      expect(inputArea?.props.className).toContain('items-start')
      expect(flatten(inputArea?.props.style)).toMatchObject({
        flexGrow: 1,
        flexShrink: 1,
        minHeight: 0,
        width: '100%',
      })
      const inputStyle = flatten(input.props.style)
      expect(inputStyle).toMatchObject({
        paddingTop: 0,
        paddingBottom: 0,
        paddingLeft: 0,
        paddingRight: 0,
        alignSelf: 'stretch',
      })
      expect(inputStyle.height).toBeUndefined()
      expect(input.props.scrollEnabled).toBe(true)
      expect(input.props.nestedScrollEnabled).toBe(true)

      const count = screen.getByText('11/200')
      const countContainer = count.parent
      expect(countContainer?.props.className).toContain('w-full')
      expect(countContainer?.props.className).toContain('shrink-0')
      expect(countContainer?.props.className).toContain('items-end')
      expect(flatten(countContainer?.props.style)).toMatchObject({ flexShrink: 0 })

      const noScroll = screen.getByTestId('multi-no-scroll')
      expect(noScroll.props.scrollEnabled).toBe(false)
      expect(noScroll.props.nestedScrollEnabled).toBe(true)

      const customPadding = flatten(screen.getByTestId('multi-custom-padding').props.style)
      expect(customPadding).toMatchObject({
        paddingTop: 0,
        paddingBottom: 0,
        paddingLeft: 8,
        paddingRight: 10,
      })
    } finally {
      if (originalOs) Object.defineProperty(Platform, 'OS', originalOs)
    }
  })
})
