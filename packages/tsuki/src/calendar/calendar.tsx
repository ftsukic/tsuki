import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentRef } from 'react'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { scheduleOnRN } from 'react-native-worklets'
import { Pressable, View } from 'react-native'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import type { CalendarMode, CalendarProps } from './types'

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六']

function classNameProps(className: string) {
  return { className } as Record<string, string>
}

function normalizeCalendarMode(mode: CalendarMode | undefined): CalendarMode {
  return mode === 'week' ? 'week' : 'month'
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
    mode,
    defaultMode = 'month',
    onModeChange,
    collapsible = false,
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
  const theme = useTsukiTheme()
  const isModeControlled = mode !== undefined
  const [uncontrolledMode, setUncontrolledMode] = useState<CalendarMode>(() =>
    normalizeCalendarMode(defaultMode),
  )
  const currentMode = isModeControlled ? normalizeCalendarMode(mode) : uncontrolledMode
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
    () => getVisibleDays(visibleDate, currentMode, weekStartsOn),
    [currentMode, visibleDate, weekStartsOn],
  )
  const selectedKey = selectedValue ? dateKey(selectedValue) : undefined
  const todayKey = dateKey(new Date())
  const titleDate = currentMode === 'week' ? (days[0] ?? visibleDate) : visibleDate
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
  const previousModeRef = useRef(currentMode)
  useEffect(() => {
    const previousMode = previousModeRef.current
    previousModeRef.current = currentMode
    if (previousMode === 'week' || currentMode !== 'week' || !selectedValue) return
    const sameMonth =
      selectedValue.getFullYear() === visibleDate.getFullYear() &&
      selectedValue.getMonth() === visibleDate.getMonth()
    if (sameMonth) emitCurrentDate(selectedValue)
  }, [currentMode, emitCurrentDate, selectedValue, visibleDate])
  const changeMode = useCallback(
    (nextMode: CalendarMode) => {
      const normalized = normalizeCalendarMode(nextMode)
      if (normalized === currentMode) return
      if (!isModeControlled) setUncontrolledMode(normalized)
      onModeChange?.(normalized)
    },
    [currentMode, isModeControlled, onModeChange],
  )
  const toggleMode = useCallback(() => {
    changeMode(currentMode === 'month' ? 'week' : 'month')
  }, [changeMode, currentMode])
  const navigate = useCallback(
    (direction: -1 | 1) => {
      emitCurrentDate(
        currentMode === 'month'
          ? addMonths(visibleDate, direction)
          : addDays(visibleDate, direction * 7),
      )
    },
    [currentMode, emitCurrentDate, visibleDate],
  )
  const pan = useMemo(() => {
    const isCollapsible = collapsible
    const gesture = Gesture.Pan().withTestId('calendar-swipe')
    if (isCollapsible) {
      gesture.minDistance(12)
    } else {
      gesture.activeOffsetX([-12, 12]).failOffsetY([-12, 12])
    }
    return gesture.onEnd((event) => {
      'worklet'
      const deltaX = event.translationX
      const deltaY = event.translationY
      if (isCollapsible && Math.abs(deltaY) >= 32 && Math.abs(deltaY) > Math.abs(deltaX) * 1.2) {
        scheduleOnRN(changeMode, deltaY < 0 ? 'week' : 'month')
        return
      }
      if (Math.abs(deltaX) >= 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
        scheduleOnRN(navigate, deltaX < 0 ? 1 : -1)
      }
    })
  }, [changeMode, collapsible, navigate])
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
              'text-tsuki-calendar-heading-font-size font-semibold text-tsuki-foreground',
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
                accessibilityLabel={`${direction < 0 ? '上一' : '下一'}${currentMode === 'month' ? '月' : '周'}`}
                accessibilityRole="button"
                {...classNameProps(
                  semanticClassName(
                    classNames,
                    'navigationButton',
                    'h-8 w-8 items-center justify-center rounded-md',
                  ),
                )}
                key={direction}
                onPress={() => navigate(direction)}
                style={[
                  { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
                  styles?.navigationButton,
                ]}
                testID={direction < 0 ? 'calendar-previous' : 'calendar-next'}
              >
                {renderTextContent(direction < 0 ? '‹' : '›', {
                  className: 'text-tsuki-calendar-navigation-font-size text-tsuki-foreground',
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
                'flex-1 text-center text-tsuki-calendar-weekday-font-size text-tsuki-muted',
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
          {Array.from({ length: currentMode === 'month' ? 6 : 1 }, (_, rowIndex) => (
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
                const outside = outsideMonth && currentMode === 'month' && !selected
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
                    'text-center text-tsuki-calendar-day-font-size',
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
                      {
                        flex: 1,
                        minHeight: 44,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 6,
                        ...(selected ? { backgroundColor: theme.semantic.colorPrimary } : {}),
                        ...(!selected && today
                          ? { borderWidth: 1, borderColor: theme.semantic.colorPrimary }
                          : {}),
                      },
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
        {collapsible ? (
          <Pressable
            accessibilityLabel={currentMode === 'month' ? '收起为周视图' : '展开为月视图'}
            accessibilityRole="button"
            onPress={toggleMode}
            testID="calendar-handle"
            {...classNameProps(
              semanticClassName(classNames, 'handle', 'items-center justify-center py-1'),
            )}
            style={[
              { alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
              styles?.handle,
            ]}
          >
            <View
              pointerEvents="none"
              testID="calendar-handle-bar"
              {...classNameProps(semanticClassName(classNames, 'handleBar', 'rounded-full'))}
              style={[
                {
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: theme.semantic.colorMuted,
                },
                styles?.handleBar,
              ]}
            />
          </Pressable>
        ) : null}
      </View>
    </GestureDetector>
  )
})

Calendar.displayName = 'Calendar'
