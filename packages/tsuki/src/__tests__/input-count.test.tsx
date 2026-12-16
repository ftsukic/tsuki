import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Input } from '..'
import { StyleSheet } from 'react-native'
import { Platform } from 'react-native'

async function changeText(label: string, value: string) {
  // The count is React state derived from TextInput's native change event.
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () => fireEvent.changeText(screen.getByLabelText(label), value))
}

describe('Input showCount', () => {
  it('does not force full height on multiline or unbordered inputs', async () => {
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: 'android',
    })
    await render(
      <>
        <Input testID="count-single-line" showCount />
        <Input testID="count-multiline" multiline showCount />
        <Input testID="unstyled-inline" bordered={false} />
      </>,
    )

    const singleLineStyle = StyleSheet.flatten(screen.getByTestId('count-single-line').props.style)
    const multilineStyle = StyleSheet.flatten(screen.getByTestId('count-multiline').props.style)
    const unborderedStyle = StyleSheet.flatten(screen.getByTestId('unstyled-inline').props.style)
    expect(singleLineStyle.height).toBe(44)
    expect(multilineStyle.height).not.toBe('100%')
    expect(unborderedStyle.height).not.toBe('100%')
    expect(multilineStyle.height).toBeUndefined()
    expect(unborderedStyle.height).toBeUndefined()
  })

  it('counts controlled values and respects maxLength', async () => {
    const onChangeText = jest.fn()
    const view = await render(
      <Input
        accessibilityLabel="Message"
        maxLength={60}
        showCount
        value="申请"
        onChangeText={onChangeText}
      />,
    )

    expect(screen.getByText('2/60')).toBeTruthy()
    await changeText('Message', '申请加入')
    expect(onChangeText).toHaveBeenCalledWith('申请加入')
    expect(screen.getByText('2/60')).toBeTruthy()

    await view.rerender(
      <Input
        accessibilityLabel="Message"
        maxLength={60}
        showCount
        value="申请加入"
        onChangeText={onChangeText}
      />,
    )
    expect(screen.getByText('4/60')).toBeTruthy()
  })

  it('updates uncontrolled counts and supports custom count rendering and styles', async () => {
    const onChangeText = jest.fn()
    await render(
      <Input
        accessibilityLabel="Note"
        defaultValue="Hi"
        showCount={({ count }) => `Length ${count}`}
        classNames={{ count: 'font-bold' }}
        styles={{ count: { letterSpacing: 1 } }}
        onChangeText={onChangeText}
      />,
    )

    expect(screen.getByText('Length 2').props.className).toContain('font-bold')
    expect(StyleSheet.flatten(screen.getByText('Length 2').props.style)).toMatchObject({
      letterSpacing: 1,
    })
    await changeText('Note', 'Hello')
    expect(onChangeText).toHaveBeenCalledWith('Hello')
    expect(screen.getByText('Length 5')).toBeTruthy()
  })

  it('top-aligns multiline text and places the count outside the input area', async () => {
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: 'android',
    })
    await render(
      <Input
        accessibilityLabel="Request"
        multiline
        showCount
        defaultValue="Hi"
        {...({ includeFontPadding: true } as object)}
      />,
    )

    const input = screen.getByLabelText('Request')
    expect(input.props.textAlignVertical).toBe('top')
    expect(input.props.includeFontPadding).toBe(true)
    expect(screen.getByText('2').parent?.props.className).toContain('items-end')
  })
})
