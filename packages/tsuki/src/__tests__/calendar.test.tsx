import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils'
import { StyleSheet } from 'react-native'
import { Calendar } from '..'

async function press(target: Parameters<typeof fireEvent.press>[0]) {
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
    const selectedDay = screen.getByTestId('calendar-day-2026-06-17')
    expect(selectedDay.props.accessibilityState.selected).toBe(true)
    expect(StyleSheet.flatten(selectedDay.props.style)).toMatchObject({
      flex: 1,
      minHeight: 44,
      backgroundColor: '#165DFF',
    })
    expect(StyleSheet.flatten(screen.getByTestId('calendar-next').props.style)).toMatchObject({
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    })
    expect(
      screen
        .getAllByTestId(/^calendar-day-/)
        .every((day) => StyleSheet.flatten(day.props.style)?.flex === 1),
    ).toBe(true)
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

  it('collapses and expands month/week views through the collapsible handle', async () => {
    const onModeChange = jest.fn()
    await render(
      <Calendar
        collapsible
        defaultCurrentDate={new Date(2026, 5, 17)}
        onModeChange={onModeChange}
      />,
    )
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(42)
    const monthHandle = screen.getByRole('button', { name: '收起为周视图' })
    expect(monthHandle.props.accessibilityLabel).toBe('收起为周视图')
    expect(screen.getByTestId('calendar-handle-bar')).toBeTruthy()
    await press(monthHandle)
    expect(onModeChange).toHaveBeenLastCalledWith('week')
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
    expect(screen.getByRole('button', { name: '展开为月视图' })).toBeTruthy()
    await press(screen.getByTestId('calendar-handle'))
    expect(onModeChange).toHaveBeenLastCalledWith('month')
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(42)
  })

  it('supports defaultMode and controlled mode with onModeChange writeback', async () => {
    const onModeChange = jest.fn()
    const view = await render(
      <Calendar collapsible defaultMode="week" defaultCurrentDate={new Date(2026, 5, 17)} />,
    )
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
    expect(screen.getByRole('button', { name: '展开为月视图' })).toBeTruthy()
    await view.unmount()

    const utils = await render(
      <Calendar
        collapsible
        mode="month"
        defaultCurrentDate={new Date(2026, 5, 17)}
        onModeChange={onModeChange}
      />,
    )
    await press(screen.getByTestId('calendar-handle'))
    expect(onModeChange).toHaveBeenCalledWith('week')
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(42)
    await utils.rerender(
      <Calendar
        collapsible
        mode="week"
        defaultCurrentDate={new Date(2026, 5, 17)}
        onModeChange={onModeChange}
      />,
    )
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
    await press(screen.getByTestId('calendar-handle'))
    expect(onModeChange).toHaveBeenLastCalledWith('month')
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
  })

  it('switches month/week through vertical gestures and keeps horizontal swipe navigation', async () => {
    const onModeChange = jest.fn()
    const onCurrentDateChange = jest.fn()
    await render(
      <Calendar
        collapsible
        defaultCurrentDate={new Date(2026, 5, 17)}
        onModeChange={onModeChange}
        onCurrentDateChange={onCurrentDateChange}
      />,
    )
    await act(async () => {
      fireGestureHandler(getByGestureTestId('calendar-swipe'), [
        { translationX: 0, translationY: -40 },
      ])
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(onModeChange).toHaveBeenLastCalledWith('week')
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)

    await act(async () => {
      fireGestureHandler(getByGestureTestId('calendar-swipe'), [
        { translationX: 0, translationY: 40 },
      ])
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(onModeChange).toHaveBeenLastCalledWith('month')
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(42)

    await act(async () => {
      fireGestureHandler(getByGestureTestId('calendar-swipe'), [
        { translationX: -64, translationY: 0 },
      ])
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(onCurrentDateChange).toHaveBeenCalledWith(new Date(2026, 6, 17))
  })

  it('focuses the selected date week when collapsing and otherwise keeps the visible week', async () => {
    const view = await render(
      <Calendar
        collapsible
        value={new Date(2026, 5, 17)}
        defaultCurrentDate={new Date(2026, 5, 1)}
      />,
    )
    await press(screen.getByTestId('calendar-handle'))
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
    expect(screen.getByTestId('calendar-day-2026-06-15')).toBeTruthy()
    expect(screen.getByTestId('calendar-day-2026-06-17')).toBeTruthy()
    expect(screen.getByTestId('calendar-day-2026-06-21')).toBeTruthy()
    await view.unmount()

    const { unmount: unmountSecondWeek } = await render(
      <Calendar
        collapsible
        value={new Date(2026, 6, 10)}
        defaultCurrentDate={new Date(2026, 5, 1)}
      />,
    )
    await press(screen.getByTestId('calendar-handle'))
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
    expect(screen.getByTestId('calendar-day-2026-06-01')).toBeTruthy()
    expect(screen.queryByTestId('calendar-day-2026-07-10')).toBeNull()
    await unmountSecondWeek()

    const utils = await render(
      <Calendar
        collapsible
        mode="month"
        value={new Date(2026, 5, 17)}
        defaultCurrentDate={new Date(2026, 5, 1)}
      />,
    )
    await utils.rerender(
      <Calendar
        collapsible
        mode="week"
        value={new Date(2026, 5, 17)}
        defaultCurrentDate={new Date(2026, 5, 1)}
      />,
    )
    expect(screen.getAllByTestId(/^calendar-day-/)).toHaveLength(7)
    expect(screen.getByTestId('calendar-day-2026-06-17')).toBeTruthy()
    expect(screen.getByTestId('calendar-day-2026-06-15')).toBeTruthy()
    await utils.unmount()
  })

  it('applies handle and handleBar semantic slots when collapsible', async () => {
    await render(
      <Calendar
        collapsible
        defaultCurrentDate={new Date(2026, 5, 17)}
        classNames={{ handle: 'handle-slot', handleBar: 'handle-bar-slot' }}
        styles={{ handle: { opacity: 0.9 }, handleBar: { width: 48 } }}
      />,
    )
    const handle = screen.getByTestId('calendar-handle')
    const bar = screen.getByTestId('calendar-handle-bar')
    expect(handle.props.className).toContain('handle-slot')
    expect(StyleSheet.flatten(handle.props.style)).toMatchObject({ opacity: 0.9 })
    expect(bar.props.className).toContain('handle-bar-slot')
    expect(StyleSheet.flatten(bar.props.style)).toMatchObject({ width: 48 })
  })
})
