import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { DatePicker } from '..'
import { createDatePickerColumns, getDatePickerBounds } from '../date-picker/value'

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

  it('keeps both boundary hours available in time mode', async () => {
    const value = new Date(2026, 5, 15, 8, 45)
    const minDate = new Date(2026, 5, 15, 8, 30)
    const maxDate = new Date(2026, 5, 15, 18, 15)
    await render(<DatePicker mode="time" value={value} minDate={minDate} maxDate={maxDate} />)

    expect(screen.getByText('08时')).toBeTruthy()
    expect(screen.getByText('18时')).toBeTruthy()
  })

  it('defaults the unbounded year wheel to ten years on either side', () => {
    const today = new Date()
    const columns = createDatePickerColumns(today, 'date', getDatePickerBounds(), 1)
    const years = columns[0].map(({ value }) => value)
    expect(years).toHaveLength(21)
    expect(years[0]).toBe(today.getFullYear() - 10)
    expect(years[20]).toBe(today.getFullYear() + 10)

    const anchoredYears = createDatePickerColumns(
      new Date(2026, 5, 15),
      'date',
      getDatePickerBounds(),
      1,
      { minYear: 2016, maxYear: 2036 },
    )[0].map(({ value }) => value)
    expect(anchoredYears).toEqual(Array.from({ length: 21 }, (_, index) => 2016 + index))
  })

  it('keeps the unbounded year wheel anchored while selecting consecutive years', async () => {
    const onChange = jest.fn()
    await render(
      <DatePicker mode="date" defaultValue={new Date(2026, 5, 15)} onChange={onChange} />,
    )

    for (let year = 2027; year <= 2036; year += 1) {
      const selectedItem = screen
        .getAllByTestId(/^picker-item-0-/)
        .find((item) => item.props.accessibilityState?.selected)
      expect(selectedItem).toBeTruthy()
      const selectedIndex = Number(selectedItem!.props.testID.split('-').at(-1))
      expect(selectedIndex).toBe(year - 2017)
      await press(screen.getByTestId(`picker-item-0-${selectedIndex + 1}`))
    }

    expect(onChange).toHaveBeenLastCalledWith(new Date(2036, 5, 15))
    expect(screen.getByTestId('picker-item-0-20').props.accessibilityState.selected).toBe(true)
    expect(screen.getByText('2036年')).toBeTruthy()
  })

  it('keeps a maxDate-only year wheel anchored while selecting consecutive years', async () => {
    const onChange = jest.fn()
    await render(
      <DatePicker
        mode="date"
        defaultValue={new Date(2026, 5, 15)}
        maxDate={new Date(2030, 11, 31)}
        onChange={onChange}
      />,
    )

    for (let year = 2025; year >= 2016; year -= 1) {
      const selectedItem = screen
        .getAllByTestId(/^picker-item-0-/)
        .find((item) => item.props.accessibilityState?.selected)
      expect(selectedItem).toBeTruthy()
      const selectedIndex = Number(selectedItem!.props.testID.split('-').at(-1))
      expect(selectedIndex).toBe(year + 1 - 2016)
      await press(screen.getByTestId(`picker-item-0-${selectedIndex - 1}`))
    }

    expect(onChange).toHaveBeenLastCalledWith(new Date(2016, 5, 15))
    expect(screen.getByTestId('picker-item-0-0').props.accessibilityState.selected).toBe(true)
    expect(screen.getByText('2016年')).toBeTruthy()
  })

  it('expands the anchored year range for an external controlled value', async () => {
    const view = await render(<DatePicker mode="date" value={new Date(2026, 5, 15)} />)

    await view.rerender(<DatePicker mode="date" value={new Date(2040, 5, 15)} />)

    expect(screen.getByTestId('picker-item-0-24').props.accessibilityState.selected).toBe(true)
    expect(screen.getByText('2040年')).toBeTruthy()
  })

  it('windows a 201-year date range while retaining its selected year', async () => {
    await render(
      <DatePicker
        mode="date"
        value={new Date(2026, 5, 15)}
        minDate={new Date(1920, 0, 1)}
        maxDate={new Date(2120, 11, 31)}
      />,
    )
    expect(screen.getAllByTestId(/^picker-item-0-/).length).toBeLessThanOrEqual(25)
    expect(screen.getByText('2026年')).toBeTruthy()
  })

  it('clips year, month, day, hour, and minute wheels at datetime bounds', () => {
    const bounds = getDatePickerBounds(new Date(2026, 11, 31, 22, 30), new Date(2027, 0, 1, 1, 15))
    const minColumns = createDatePickerColumns(
      new Date(2026, 11, 31, 22, 30),
      'datetime',
      bounds,
      15,
    )
    expect(minColumns[0].map(({ value }) => value)).toEqual([2026, 2027])
    expect(minColumns[1].map(({ value }) => value)).toEqual([12])
    expect(minColumns[2].map(({ value }) => value)).toEqual([31])
    expect(minColumns[3].map(({ value }) => value)).toEqual([22, 23])
    expect(minColumns[4].map(({ value }) => value)).toEqual([30, 45])

    const maxColumns = createDatePickerColumns(new Date(2027, 0, 1, 1, 15), 'datetime', bounds, 15)
    expect(maxColumns[1].map(({ value }) => value)).toEqual([1])
    expect(maxColumns[2].map(({ value }) => value)).toEqual([1])
    expect(maxColumns[3].map(({ value }) => value)).toEqual([0, 1])
    expect(maxColumns[4].map(({ value }) => value)).toEqual([0, 15])
  })
})
