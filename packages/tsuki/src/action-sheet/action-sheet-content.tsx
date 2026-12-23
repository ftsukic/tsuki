import { createElement, useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { Divider } from '../divider'
import { Loading } from '../loading'
import { PressableRuntime } from '../pressable/pressable'
import type { PressableRuntimeProps } from '../pressable/types'
import { semanticClassName } from '../style/semantic'
import { TextClassContext } from '../text/context'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
import { useMotionValue } from '../motion/useMotionValue'
import type { ActionSheetAction, ActionSheetClassNames, ActionSheetStyles } from './types'

const StyledView = View as ComponentType<ViewProps & { className?: string }>

interface ActionSheetContentProps extends Omit<ViewProps, 'children' | 'style' | 'className'> {
  title?: ReactNode
  description?: ReactNode
  actions?: readonly ActionSheetAction[]
  loadingSize?: number
  cancelText?: ReactNode
  children?: ReactNode
  classNames?: ActionSheetClassNames
  styles?: ActionSheetStyles
  testID?: string
  onActionPress?: (action: ActionSheetAction, index: number) => void
  onCancelPress?: () => void
  onConfirmationComplete?: (action: ActionSheetAction, index: number) => void
  onConfirmingChange?: (confirming: boolean) => void
  visible?: boolean
}

function hasContent(content: ReactNode) {
  return content !== null && content !== undefined && content !== false && content !== ''
}

export function ActionSheetContent({
  title,
  description,
  actions = [],
  loadingSize,
  cancelText = 'Cancel',
  children,
  classNames,
  styles,
  testID,
  onActionPress,
  onCancelPress,
  onConfirmationComplete,
  onConfirmingChange,
  visible = true,
  ...viewProps
}: ActionSheetContentProps) {
  const theme = useTsukiTheme()
  const [selectedConfirmation, setSelectedConfirmation] = useState<{
    action: ActionSheetAction
    index: number
  } | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [direction, setDirection] = useState<1 | -1>(1)
  const confirmingRef = useRef(false)
  const progress = useMotionValue(1)
  const displayTitle = selectedConfirmation ? selectedConfirmation.action.confirm?.title : title
  const displayDescription = selectedConfirmation
    ? selectedConfirmation.action.confirm?.description
    : description
  const displayCancelText = selectedConfirmation
    ? (selectedConfirmation.action.confirm?.cancelText ?? '取消')
    : cancelText
  const hasHeader = hasContent(displayTitle) || hasContent(displayDescription)
  const hasActions = actions.length > 0
  const hasCustomContent = hasContent(children)
  const pageStyle = useAnimatedStyle(() => {
    const value = progress.value.get()
    return {
      opacity: value,
      transform: [{ translateX: direction === 1 ? (1 - value) * 24 : -value * 24 }],
    }
  }, [direction, progress.value])

  useEffect(() => {
    if (visible) return
    setSelectedConfirmation(null)
    confirmingRef.current = false
    setConfirming(false)
    onConfirmingChange?.(false)
    progress.value.set(1)
  }, [onConfirmingChange, progress.value, visible])

  const handleActionPress = useCallback(
    (action: ActionSheetAction, index: number) => {
      if (!action.confirm) {
        onActionPress?.(action, index)
        return
      }

      setDirection(-1)
      progress.animateTo(0, { duration: 100 }, () => {
        setSelectedConfirmation({ action, index })
        setDirection(1)
        progress.value.set(0)
        progress.animateTo(1, { duration: 160 })
      })
    },
    [onActionPress, progress],
  )

  const handleConfirm = useCallback(async () => {
    if (!selectedConfirmation || confirmingRef.current) return
    confirmingRef.current = true
    setConfirming(true)
    onConfirmingChange?.(true)
    try {
      await selectedConfirmation.action.confirm?.onConfirm?.()
    } catch {
      confirmingRef.current = false
      setConfirming(false)
      onConfirmingChange?.(false)
      return
    }
    selectedConfirmation.action.onPress?.(selectedConfirmation.action, selectedConfirmation.index)
    onConfirmationComplete?.(selectedConfirmation.action, selectedConfirmation.index)
  }, [onConfirmationComplete, onConfirmingChange, selectedConfirmation])

  const header = hasHeader ? (
    <StyledView
      className={semanticClassName(classNames, 'header', 'items-center px-5 pb-3 pt-5')}
      style={styles?.header}
      testID={testID ? `${testID}-header` : 'action-sheet-header'}
    >
      {hasContent(displayTitle)
        ? renderTextContent(displayTitle, {
            className: semanticClassName(
              classNames,
              'title',
              'text-tsuki-actionsheet-title-font-size text-tsuki-foreground',
            ),
            style: styles?.title,
          })
        : null}
      {hasContent(displayDescription)
        ? renderTextContent(displayDescription, {
            className: semanticClassName(
              classNames,
              'description',
              'mt-1 text-tsuki-actionsheet-description-font-size text-tsuki-muted',
            ),
            style: styles?.description,
          })
        : null}
    </StyledView>
  ) : null

  const actionList = hasActions ? (
    <StyledView
      className={semanticClassName(classNames, 'actionList', 'w-full')}
      style={styles?.actionList}
      testID={testID ? `${testID}-actions` : 'action-sheet-actions'}
    >
      {actions.map((action, index) => {
        const disabled = action.disabled === true || action.loading === true
        const actionColor = action.color
        const name = renderTextContent(action.name, {
          className: semanticClassName(
            classNames,
            'actionName',
            `text-tsuki-actionsheet-action-font-size ${action.destructive ? 'text-tsuki-danger' : 'text-tsuki-foreground'}`,
          ),
          style: [
            actionColor ? { color: actionColor } : undefined,
            styles?.label,
            styles?.actionName,
          ],
        })
        const descriptionContent = hasContent(action.description)
          ? renderTextContent(action.description, {
              className: semanticClassName(
                classNames,
                'actionDescription',
                'mt-1 text-tsuki-actionsheet-description-font-size text-tsuki-muted',
              ),
              style: styles?.actionDescription,
            })
          : null
        const row = createElement(
          PressableRuntime,
          {
            accessibilityRole: 'button',
            accessibilityState: { disabled, busy: action.loading === true },
            className: semanticClassName(
              classNames,
              'action',
              'min-h-tsuki-actionsheet-item w-full flex-row items-center justify-center px-5 py-3',
            ),
            disabled,
            feedback: {
              mode: 'background',
              idleColor: 'transparent',
              pressedColor: theme.semantic.colorFill,
            },
            onPress: () => handleActionPress(action, index),
            style: [
              { minHeight: theme.components.ActionSheet.itemMinHeight },
              disabled ? { opacity: 0.5 } : undefined,
              styles?.item,
              styles?.action,
            ],
            testID: testID ? `${testID}-action-${index}` : `action-sheet-action-${index}`,
          } as PressableRuntimeProps,
          <StyledView className="flex-1 items-center">
            <TextClassContext.Provider
              value={semanticClassName(
                classNames,
                'actionName',
                'text-tsuki-actionsheet-action-font-size',
              )}
            >
              {name}
            </TextClassContext.Provider>
            {descriptionContent}
          </StyledView>,
          action.loading ? (
            <StyledView
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
              style={{ marginLeft: 12 }}
            >
              <Loading
                size={action.loadingSize ?? loadingSize ?? theme.components.ActionSheet.loadingSize}
                color={actionColor}
                testID={
                  testID
                    ? `${testID}-action-${index}-loading`
                    : `action-sheet-action-${index}-loading`
                }
              />
            </StyledView>
          ) : null,
        )
        return (
          <StyledView key={index}>
            {index > 0 ? (
              <Divider
                className={semanticClassName(classNames, 'actionDivider')}
                style={styles?.actionDivider}
              />
            ) : null}
            {row}
          </StyledView>
        )
      })}
    </StyledView>
  ) : null

  const customContent = hasCustomContent ? (
    <StyledView
      className={semanticClassName(classNames, 'customContent', 'w-full px-5 py-4')}
      style={styles?.customContent}
      testID={testID ? `${testID}-custom-content` : 'action-sheet-custom-content'}
    >
      {renderTextContent(children, {
        className: 'text-tsuki-actionsheet-content-font-size text-tsuki-foreground',
      })}
    </StyledView>
  ) : null

  const cancel = hasContent(displayCancelText) ? (
    <StyledView
      className={semanticClassName(classNames, 'cancelGap', 'mt-tsuki-actionsheet-cancel-gap')}
      style={[styles?.footer, styles?.cancelGap]}
    >
      <Divider
        className={semanticClassName(classNames, 'cancelDivider', 'bg-tsuki-border')}
        style={styles?.cancelDivider}
      />
      <PressableRuntime
        accessibilityRole="button"
        className={semanticClassName(
          classNames,
          'cancel',
          'min-h-tsuki-actionsheet-item items-center justify-center px-5 py-3',
        )}
        feedback={{
          mode: 'background',
          idleColor: 'transparent',
          pressedColor: theme.semantic.colorFill,
        }}
        disabled={confirming}
        accessibilityState={confirming ? { disabled: true } : undefined}
        onPress={onCancelPress}
        style={[{ minHeight: theme.components.ActionSheet.itemMinHeight }, styles?.cancel]}
        testID={testID ? `${testID}-cancel` : 'action-sheet-cancel'}
      >
        {renderTextContent(displayCancelText, {
          className: semanticClassName(
            classNames,
            'cancelText',
            'text-tsuki-actionsheet-action-font-size text-tsuki-foreground',
          ),
          style: [styles?.cancelLabel, styles?.cancelText],
        })}
      </PressableRuntime>
    </StyledView>
  ) : null

  const page = selectedConfirmation ? (
    <>
      {header}
      <StyledView className={semanticClassName(classNames, 'actionList', 'w-full')}>
        <PressableRuntime
          accessibilityRole="button"
          accessibilityState={{ disabled: confirming, busy: confirming }}
          className={semanticClassName(
            classNames,
            'action',
            'min-h-tsuki-actionsheet-item w-full flex-row items-center justify-center px-5 py-3',
          )}
          disabled={confirming}
          feedback={{
            mode: 'background',
            idleColor: 'transparent',
            pressedColor: theme.semantic.colorFill,
          }}
          onPress={() => void handleConfirm()}
          style={[
            { minHeight: theme.components.ActionSheet.itemMinHeight },
            confirming ? { opacity: 0.5 } : undefined,
            styles?.action,
          ]}
          testID={testID ? `${testID}-confirm` : 'action-sheet-confirm'}
        >
          {renderTextContent(selectedConfirmation.action.confirm!.confirmText ?? '确认', {
            className: semanticClassName(
              classNames,
              'actionName',
              `text-tsuki-actionsheet-action-font-size ${selectedConfirmation.action.confirm!.destructive ? 'text-tsuki-danger' : 'text-tsuki-foreground'}`,
            ),
            style: styles?.actionName,
          })}
          {confirming ? (
            <StyledView
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
              style={{ marginLeft: 12 }}
            >
              <Loading
                size={loadingSize ?? theme.components.ActionSheet.loadingSize}
                color={
                  selectedConfirmation.action.confirm!.destructive
                    ? theme.semantic.colorDanger
                    : theme.semantic.colorForeground
                }
                testID={testID ? `${testID}-confirm-loading` : 'action-sheet-confirm-loading'}
              />
            </StyledView>
          ) : null}
        </PressableRuntime>
      </StyledView>
      <Divider
        className={semanticClassName(classNames, 'actionDivider')}
        style={styles?.actionDivider}
      />
      {cancel}
    </>
  ) : (
    <>
      {header}
      {hasHeader && (hasActions || hasCustomContent) ? (
        <Divider
          className={semanticClassName(classNames, 'actionDivider')}
          style={styles?.actionDivider}
        />
      ) : null}
      {actionList}
      {customContent}
      {cancel}
    </>
  )

  return createElement(
    StyledView,
    {
      ...viewProps,
      className: semanticClassName(classNames, 'body', 'w-full flex-col'),
      testID: testID ? `${testID}-body` : 'action-sheet-body',
    } as ViewProps,
    <Animated.View style={pageStyle}>{page}</Animated.View>,
  )
}
