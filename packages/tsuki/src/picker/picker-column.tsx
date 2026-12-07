import { useEffect, useRef } from 'react'
import { View } from 'react-native'
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewProps } from 'react-native'
import { Pressable, ScrollView } from 'react-native-gesture-handler'
import { semanticClassName } from '../style/semantic'
import { renderTextContent } from '../text/render-text'
import type { PickerClassNames, PickerOption, PickerStyles } from './types'

function classNameProps(className: string) {
  return { className } as Record<string, string>
}

interface PickerColumnProps {
  index: number
  options: readonly PickerOption[]
  selectedIndex: number
  itemHeight: number
  visibleItemCount: number
  classNames?: PickerClassNames
  styles?: PickerStyles
  scrollViewProps?: ScrollViewProps
  onSelect: (index: number) => void
}

export function PickerColumn({
  index,
  options,
  selectedIndex,
  itemHeight,
  visibleItemCount,
  classNames,
  styles,
  scrollViewProps,
  onSelect,
}: PickerColumnProps) {
  const scrollRef = useRef<ScrollView>(null)
  const sidePadding = (visibleItemCount - 1) / 2

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: selectedIndex * itemHeight, animated: false })
  }, [itemHeight, selectedIndex])

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.y / itemHeight)
    const boundedIndex = Math.max(0, Math.min(options.length - 1, nextIndex))
    if (options[boundedIndex]?.disabled) {
      let nearestEnabled = -1
      let nearestDistance = Number.POSITIVE_INFINITY
      options.forEach((option, candidate) => {
        const distance = Math.abs(candidate - boundedIndex)
        if (!option.disabled && distance < nearestDistance) {
          nearestEnabled = candidate
          nearestDistance = distance
        }
      })
      onSelect(nearestEnabled >= 0 ? nearestEnabled : selectedIndex)
      return
    }
    onSelect(boundedIndex)
  }

  return (
    <View
      {...classNameProps(semanticClassName(classNames, 'column', 'min-w-0 flex-1'))}
      style={styles?.column}
      testID={`picker-column-${index}`}
    >
      <ScrollView
        {...scrollViewProps}
        ref={scrollRef}
        accessibilityRole="adjustable"
        {...classNameProps('flex-1')}
        contentContainerStyle={[
          { paddingVertical: sidePadding * itemHeight },
          scrollViewProps?.contentContainerStyle,
        ]}
        decelerationRate="fast"
        disableIntervalMomentum
        onMomentumScrollEnd={handleScrollEnd}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        testID={`picker-scroll-${index}`}
      >
        {options.map((option, optionIndex) => {
          const selected = optionIndex === selectedIndex
          const disabled = Boolean(option.disabled)
          const labelClassName = semanticClassName(
            classNames,
            'optionLabel',
            [
              'text-center text-sm',
              selected ? 'text-tsuki-primary' : 'text-tsuki-foreground',
              selected ? 'font-semibold' : undefined,
              disabled ? 'opacity-40' : undefined,
            ],
            selected ? classNames?.selectedOptionLabel : undefined,
          )
          const labelStyle = [
            styles?.optionLabel,
            selected ? styles?.selectedOptionLabel : undefined,
            disabled ? { opacity: 0.4 } : undefined,
          ]
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled, selected }}
              {...classNameProps(
                semanticClassName(
                  classNames,
                  'option',
                  [
                    'items-center justify-center',
                    selected ? 'bg-tsuki-fill rounded-md' : undefined,
                    disabled ? 'opacity-50' : undefined,
                  ],
                  [
                    selected ? classNames?.selectedOption : undefined,
                    disabled ? classNames?.disabledOption : undefined,
                  ],
                ),
              )}
              disabled={disabled}
              key={`${String(option.value)}-${optionIndex}`}
              onPress={() => onSelect(optionIndex)}
              style={[
                { height: itemHeight },
                styles?.option,
                selected ? styles?.selectedOption : undefined,
                disabled ? styles?.disabledOption : undefined,
              ]}
              testID={`picker-item-${index}-${optionIndex}`}
            >
              {renderTextContent(option.label ?? option.text ?? option.value, {
                className: labelClassName,
                style: labelStyle,
                numberOfLines: 1,
              })}
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}
