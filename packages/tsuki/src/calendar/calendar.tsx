import { forwardRef, useCallback, useMemo, useState } from 'react'
import type { ComponentRef } from 'react'
import { Gesture, GestureDetector, Pressable } from 'react-native-gesture-handler'
import { scheduleOnRN } from 'react-native-worklets'
import { View } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import type { CalendarMode, CalendarProps } from './types'

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六']
const SWIPE_THRESHOLD = 48

function classNameProps(className: string) {
  return { className } as Record<string, string>
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function dateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addDays(date: Date, amount: number): Date {
  const next = startOfDay(date)
  next.setDate(next.getDate() + amount)
  return next
}

function addMonths(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  target.setDate(
    Math.min(date.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()),
  )
  return target
}

function getVisibleDays(date: Date, mode: CalendarMode, weekStartsOn: number): Date[] {
  if (mode === 'week') {
    const offset = (date.getDay() - weekStartsOn + 7) % 7
    return Array.from({ length: 7 }, (_, index) => addDays(date, index - offset))
  }
  const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
  const offset = (monthStart.getDay() - weekStartsOn + 7) % 7
  const firstDay = addDays(monthStart, -offset)
  return Array.from({ length: 42 }, (_, index) => addDays(firstDay, index))
}

export const Calendar = forwardRef<ComponentRef<typeof View>, CalendarProps>(function Calendar(
  {
    mode = 'month',
    value,
    defaultValue,
    currentDate,
    defaultCurrentDate,
    weekStartsOn = 1,
    weekdayLabels = WEEKDAY_LABELS,
    markedDates,
    renderDayExtra,
    disabledDate,
    onChange,
    onCurrentDateChange,
    className,
    classNames,
    style,
    styles,
    ...viewProps
  },
  ref,
) {
  const isValueControlled = value !== undefined
  const [uncontrolledValue, setUncontrolledValue] = useState<Date | undefined>(
    defaultValue ? startOfDay(defaultValue) : undefined,
  )
  const selectedValue = isValueControlled ? value : uncontrolledValue
  const [uncontrolledCurrentDate, setUncontrolledCurrentDate] = useState(() =>
    startOfDay(defaultCurrentDate ?? currentDate ?? value ?? defaultValue ?? new Date()),
  )
  const visibleDate = startOfDay(currentDate ?? uncontrolledCurrentDate)
  const days = useMemo(
    () => getVisibleDays(visibleDate, mode, weekStartsOn),
    [mode, visibleDate, weekStartsOn],
  )
  const selectedKey = selectedValue ? dateKey(selectedValue) : undefined
  const todayKey = dateKey(new Date())
  const titleDate = mode === 'week' ? (days[0] ?? visibleDate) : visibleDate
  const title = `${titleDate.getFullYear()}年${String(titleDate.getMonth() + 1).padStart(2, '0')}月`
  const weekLabels = Array.from(
    { length: 7 },
    (_, index) => weekdayLabels[(weekStartsOn + index) % weekdayLabels.length],
  )

  const emitCurrentDate = useCallback(
    (date: Date) => {
      const next = startOfDay(date)
      if (currentDate === undefined) setUncontrolledCurrentDate(next)
      onCurrentDateChange?.(next)
    },
    [currentDate, onCurrentDateChange],
  )
  const navigate = useCallback(
    (direction: -1 | 1) => {
      emitCurrentDate(
        mode === 'month' ? addMonths(visibleDate, direction) : addDays(visibleDate, direction * 7),
      )
    },
    [emitCurrentDate, mode, visibleDate],
  )
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .withTestId('calendar-swipe')
        .activeOffsetX([-12, 12])
        .failOffsetY([-12, 12])
        .onEnd((event) => {
          const deltaX = event.translationX
          if (
            Math.abs(deltaX) >= SWIPE_THRESHOLD &&
            Math.abs(deltaX) > Math.abs(event.translationY) * 1.4
          ) {
            scheduleOnRN(navigate, deltaX < 0 ? 1 : -1)
          }
        }),
    [navigate],
  )
  const selectDate = (date: Date) => {
    if (disabledDate?.(date)) return
    const next = startOfDay(date)
    if (!isValueControlled) setUncontrolledValue(next)
    onChange?.(next)
    if (
      date.getMonth() !== visibleDate.getMonth() ||
      date.getFullYear() !== visibleDate.getFullYear()
    ) {
      emitCurrentDate(next)
    }
  }

  return (
    <GestureDetector gesture={pan}>
      <View
        {...viewProps}
        ref={ref}
        {...classNameProps(
          semanticClassName(classNames, 'root', 'gap-3 rounded-lg bg-tsuki-surface p-3', className),
        )}
        style={[styles?.root, style]}
        testID={viewProps.testID ?? 'calendar'}
      >
        <View
          {...classNameProps(
            semanticClassName(classNames, 'header', 'flex-row items-center justify-between'),
          )}
          style={styles?.header}
        >
          {renderTextContent(title, {
            className: semanticClassName(
              classNames,
              'heading',
              'text-base font-semibold text-tsuki-foreground',
            ),
            style: styles?.heading,
            testID: 'calendar-heading',
          })}
          <View
            {...classNameProps(
              semanticClassName(classNames, 'navigation', 'flex-row items-center'),
            )}
            style={styles?.navigation}
          >
            {([-1, 1] as const).map((direction) => (
              <Pressable
                accessibilityLabel={`${direction < 0 ? '上一个' : '下一个'}${mode === 'month' ? '月' : '周'}`}
                accessibilityRole="button"
                {...classNameProps(
                  semanticClassName(
                    classNames,
                    'navigationButton',
                    'h-11 w-11 items-center justify-center rounded-md',
                  ),
                )}
                key={direction}
                onPress={() => navigate(direction)}
                style={styles?.navigationButton}
                testID={direction < 0 ? 'calendar-previous' : 'calendar-next'}
              >
                {renderTextContent(direction < 0 ? '‹' : '›', {
                  className: 'text-2xl text-tsuki-foreground',
                  style: { fontSize: 22 },
                })}
              </Pressable>
            ))}
          </View>
        </View>
        <View
          {...classNameProps(semanticClassName(classNames, 'weekdayHeader', 'flex-row'))}
          style={styles?.weekdayHeader}
        >
          {weekLabels.map((label, index) =>
            renderTextContent(label, {
              className: semanticClassName(
                classNames,
                'weekday',
                'flex-1 text-center text-xs text-tsuki-muted',
              ),
              key: `${index}-${label}`,
              style: styles?.weekday,
            }),
          )}
        </View>
        <View
          accessibilityLabel="日期网格"
          {...classNameProps(semanticClassName(classNames, 'grid', 'gap-1'))}
          style={styles?.grid}
          testID="calendar-grid"
        >
          {Array.from({ length: mode === 'month' ? 6 : 1 }, (_, rowIndex) => (
            <View
              {...classNameProps(semanticClassName(classNames, 'week', 'flex-row'))}
              key={rowIndex}
              style={styles?.week}
            >
              {days.slice(rowIndex * 7, rowIndex * 7 + 7).map((date) => {
                const key = dateKey(date)
                const selected = key === selectedKey
                const today = key === todayKey
                const outsideMonth = date.getMonth() !== visibleDate.getMonth()
                const outside = outsideMonth && mode === 'month' && !selected
                const disabled = disabledDate?.(date) ?? false
                const marks = markedDates?.[key] ?? []
                const extra = renderDayExtra?.(date)
                const dayClassName = semanticClassName(
                  classNames,
                  'day',
                  [
                    'min-h-11 flex-1 items-center justify-center rounded-md',
                    selected
                      ? 'bg-tsuki-primary'
                      : !selected && today
                        ? 'border border-tsuki-primary'
                        : undefined,
                  ],
                  [
                    selected ? classNames?.selectedDay : undefined,
                    !selected && today ? classNames?.todayDay : undefined,
                  ],
                )
                const dayLabelClassName = semanticClassName(
                  classNames,
                  'dayLabel',
                  [
                    'text-center text-sm',
                    selected
                      ? 'text-tsuki-primary-foreground'
                      : today
                        ? 'text-tsuki-primary'
                        : 'text-tsuki-foreground',
                    selected ? 'font-semibold' : undefined,
                    outside ? 'text-tsuki-muted opacity-60' : undefined,
                    disabled ? 'opacity-40' : undefined,
                  ],
                  [
                    selected ? classNames?.selectedDayLabel : undefined,
                    !selected && today ? classNames?.todayDayLabel : undefined,
                    outside ? classNames?.outsideDayLabel : undefined,
                    disabled ? classNames?.disabledDayLabel : undefined,
                  ],
                )
                return (
                  <Pressable
                    accessibilityLabel={`${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`}
                    accessibilityRole="button"
                    accessibilityState={{ disabled, selected }}
                    {...classNameProps(dayClassName)}
                    disabled={disabled}
                    key={key}
                    onPress={() => selectDate(date)}
                    style={[
                      styles?.day,
                      selected ? styles?.selectedDay : undefined,
                      !selected && today ? styles?.todayDay : undefined,
                    ]}
                    testID={`calendar-day-${key}`}
                  >
                    {renderTextContent(date.getDate(), {
                      className: dayLabelClassName,
                      style: [
                        styles?.dayLabel,
                        selected ? styles?.selectedDayLabel : undefined,
                        !selected && today ? styles?.todayDayLabel : undefined,
                        outside ? styles?.outsideDayLabel : undefined,
                        disabled ? styles?.disabledDayLabel : undefined,
                      ],
                    })}
                    <View
                      {...classNameProps(
                        semanticClassName(
                          classNames,
                          'dayExtra',
                          'h-1 flex-row items-center justify-center gap-1',
                        ),
                      )}
                      style={styles?.dayExtra}
                    >
                      {marks.map((mark, markIndex) => (
                        <View
                          accessibilityLabel={mark.label}
                          accessible={Boolean(mark.label)}
                          {...classNameProps(
                            semanticClassName(
                              classNames,
                              'mark',
                              'h-1 w-1 rounded-full bg-tsuki-primary',
                            ),
                          )}
                          key={`${key}-mark-${markIndex}`}
                          style={[
                            mark.color ? { backgroundColor: mark.color } : undefined,
                            styles?.mark,
                          ]}
                          testID={`calendar-mark-${key}-${markIndex}`}
                        >
                          {renderTextContent(mark.content)}
                        </View>
                      ))}
                      {extra}
                    </View>
                  </Pressable>
                )
              })}
            </View>
          ))}
        </View>
      </View>
    </GestureDetector>
  )
})

Calendar.displayName = 'Calendar'
