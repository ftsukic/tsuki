import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils'
import { Calendar } from '..'

async function press(target: Parameters<typeof fireEvent.press>[0]) {
  // RNGH Pressable updates are flushed after its event callback returns.
  // eslint-disable-next-line testing-library/no-await-sync-events
  await fireEvent.press(target)
}

describe('Calendar', () => {
  it('renders one configured week, selected state, marks, and button navigation', async () => {
    const onChange = jest.fn()
    const onCurrentDateChange = jest.fn()
    await render(
      <Calendar
        mode="week"
        currentDate={new Date(2026, 5, 17)}
        weekStartsOn={0}
        value={new Date(2026, 5, 17)}
        markedDates={{ '2026-06-17': [{ label: 'Release' }] }}
        onChange={onChange}
        onCurrentDateChange={onCurrentDateChange}
      />,
    )

    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
    expect(screen.getByTestId('calendar-day-2026-06-14')).toBeTruthy()
    expect(screen.getByTestId('calendar-day-2026-06-20')).toBeTruthy()
    expect(screen.getByTestId('calendar-day-2026-06-17').props.accessibilityState.selected).toBe(
      true,
    )
    expect(screen.getByTestId('calendar-mark-2026-06-17-0').props.accessibilityLabel).toBe(
      'Release',
    )

    await press(screen.getByTestId('calendar-next'))
    expect(onCurrentDateChange).toHaveBeenCalledWith(new Date(2026, 5, 24))
    await press(screen.getByTestId('calendar-day-2026-06-18'))
    expect(onChange).toHaveBeenCalledWith(new Date(2026, 5, 18))
  })

  it('navigates by swipe with the same controlled date callback', async () => {
    const onCurrentDateChange = jest.fn()
    await render(
      <Calendar
        currentDate={new Date(2026, 5, 17)}
        mode="week"
        onCurrentDateChange={onCurrentDateChange}
      />,
    )

    await act(async () => {
      fireGestureHandler(getByGestureTestId('calendar-swipe'), [
        { translationX: -64, translationY: 0 },
      ])
      await Promise.resolve()
    })
    expect(onCurrentDateChange).toHaveBeenCalledWith(new Date(2026, 5, 24))
  })

  it('renders a six-week month grid and disables dates through the public predicate', async () => {
    await render(
      <Calendar
        currentDate={new Date(2026, 5, 1)}
        disabledDate={(date) => date.getDate() === 15}
        markedDates={{ '2026-06-15': [{ color: '#f00' }] }}
      />,
    )

    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(42)
    expect(screen.getByTestId('calendar-day-2026-06-15').props.accessibilityState.disabled).toBe(
      true,
    )
    expect(screen.getByTestId('calendar-mark-2026-06-15-0')).toBeTruthy()
  })
})
