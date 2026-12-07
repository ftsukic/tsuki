import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { Picker } from '..'

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  // RNGH Pressable updates are flushed after its event callback returns.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(target)
}

describe('Picker', () => {
  it('selects enabled options and reports the value and option for each wheel', async () => {
    const onChange = jest.fn()
    const columns = [
      [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Unavailable', value: 'off', disabled: true },
      ],
      [1, 2, 3],
    ] as const
    await render(<Picker columns={columns} defaultValue={['small', 2]} onChange={onChange} />)

    await press(screen.getByTestId('picker-item-0-1'))

    expect(onChange).toHaveBeenCalledWith(['medium', 2], [columns[0][1], { label: 2, value: 2 }])
    await waitFor(() => {
      expect(screen.getByTestId('picker-item-0-1').props.accessibilityState.selected).toBe(true)
    })
    expect(screen.getByTestId('picker-item-0-2').props.accessibilityState.disabled).toBe(true)
  })

  it('keeps a controlled selection until the owner updates value and exposes semantic slots', async () => {
    const onChange = jest.fn()
    const view = await render(
      <Picker
        className="mx-2"
        classNames={{ root: 'rounded-lg', selectedOption: 'bg-blue-100' }}
        columns={[
          [
            { label: 'One', value: 1 },
            { label: 'Two', value: 2 },
          ],
        ]}
        onChange={onChange}
        testID="controlled-picker"
        value={[1]}
      />,
    )

    await press(screen.getByTestId('picker-item-0-1'))
    expect(onChange).toHaveBeenCalledWith([2], [{ label: 'Two', value: 2 }])
    expect(screen.getByTestId('picker-item-0-0').props.accessibilityState.selected).toBe(true)
    expect(screen.getByTestId('controlled-picker').props.className).toContain('rounded-lg')
    expect(screen.getByTestId('controlled-picker').props.className).toContain('mx-2')

    await view.rerender(
      <Picker
        columns={[
          [
            { label: 'One', value: 1 },
            { label: 'Two', value: 2 },
          ],
        ]}
        value={[2]}
      />,
    )
    expect(screen.getByTestId('picker-item-0-1').props.accessibilityState.selected).toBe(true)
  })

  it('selects the snapped wheel row after scrolling ends', async () => {
    const onChange = jest.fn()
    await render(<Picker columns={[[1, 2, 3]]} defaultValue={[1]} onChange={onChange} />)

    await act(async () => {
      screen.getByTestId('picker-scroll-0').props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { y: 44 } },
      })
      await Promise.resolve()
    })

    expect(onChange).toHaveBeenCalledWith([2], [{ label: 2, value: 2 }])
  })
})
