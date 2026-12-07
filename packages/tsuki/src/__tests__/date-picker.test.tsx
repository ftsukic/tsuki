import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { DatePicker } from '..'

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  // RNGH Pressable updates are flushed after its event callback returns.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(target)
}

describe('DatePicker', () => {
  it('constrains date-time columns by inclusive bounds and applies minuteStep', async () => {
    const onChange = jest.fn()
    const onConfirm = jest.fn()
    await render(
      <DatePicker
        mode="datetime"
        defaultValue={new Date(2026, 5, 15, 9, 30)}
        minDate={new Date(2026, 5, 15, 9, 15)}
        maxDate={new Date(2026, 5, 15, 10, 30)}
        minuteStep={15}
        onChange={onChange}
        onConfirm={onConfirm}
      />,
    )

    expect(screen.getAllByText('15分').length).toBeGreaterThan(0)
    expect(screen.getAllByText('30分').length).toBeGreaterThan(0)
    await press(screen.getByTestId('picker-item-3-1'))

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith(new Date(2026, 5, 15, 10, 30))
    })
    await press(screen.getByTestId('picker-confirm'))
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(new Date(2026, 5, 15, 10, 30))
    })
  })

  it('supports date and time modes with a controlled Date value', async () => {
    const onChange = jest.fn()
    const view = await render(
      <DatePicker mode="date" value={new Date(2026, 1, 28, 13)} onChange={onChange} />,
    )
    expect(screen.getByText('选择日期')).toBeTruthy()
    expect(screen.getByText('28日')).toBeTruthy()
    await view.unmount()

    await render(<DatePicker mode="time" value={new Date(2026, 1, 28, 12, 15)} minuteStep={15} />)
    expect(screen.getByText('选择时间')).toBeTruthy()
    expect(screen.getByText('12时')).toBeTruthy()
    expect(screen.getByText('15分')).toBeTruthy()
  })
})
