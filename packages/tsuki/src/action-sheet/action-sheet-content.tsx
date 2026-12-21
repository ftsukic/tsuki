import { createElement } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { View } from 'react-native'
import type { ViewProps } from 'react-native'
import { Divider } from '../divider'
import { Loading } from '../loading'
import { PressableRuntime } from '../pressable/pressable'
import type { PressableRuntimeProps } from '../pressable/types'
import { semanticClassName } from '../style/semantic'
import { TextClassContext } from '../text/context'
import { renderTextContent } from '../text/render-text'
import { useTsukiTheme } from '../theme/theme'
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
  ...viewProps
}: ActionSheetContentProps) {
  const theme = useTsukiTheme()
  const hasHeader = hasContent(title) || hasContent(description)
  const hasActions = actions.length > 0
  const hasCustomContent = hasContent(children)

  const header = hasHeader ? (
    <StyledView
      className={semanticClassName(classNames, 'header', 'items-center px-5 pb-3 pt-5')}
      style={styles?.header}
      testID={testID ? `${testID}-header` : 'action-sheet-header'}
    >
      {hasContent(title)
        ? renderTextContent(title, {
            className: semanticClassName(
              classNames,
              'title',
              'text-tsuki-actionsheet-title-font-size font-semibold text-tsuki-foreground',
            ),
            style: styles?.title,
          })
        : null}
      {hasContent(description)
        ? renderTextContent(description, {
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
        const actionColor =
          action.color ??
          (action.destructive ? theme.semantic.colorDanger : theme.semantic.colorForeground)
        const name = renderTextContent(action.name, {
          className: semanticClassName(
            classNames,
            'actionName',
            'text-tsuki-actionsheet-action-font-size',
          ),
          style: [{ color: actionColor }, styles?.label, styles?.actionName],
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
              pressedColor: theme.semantic.colorSurface,
            },
            onPress: () => onActionPress?.(action, index),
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

  const cancel = hasContent(cancelText) ? (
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
          pressedColor: theme.semantic.colorSurface,
        }}
        onPress={onCancelPress}
        style={[{ minHeight: theme.components.ActionSheet.itemMinHeight }, styles?.cancel]}
        testID={testID ? `${testID}-cancel` : 'action-sheet-cancel'}
      >
        {renderTextContent(cancelText, {
          className: semanticClassName(
            classNames,
            'cancelText',
            'text-tsuki-actionsheet-action-font-size font-semibold text-tsuki-foreground',
          ),
          style: [styles?.cancelLabel, styles?.cancelText],
        })}
      </PressableRuntime>
    </StyledView>
  ) : null

  return createElement(
    StyledView,
    {
      ...viewProps,
      className: semanticClassName(classNames, 'body', 'w-full flex-col'),
      testID: testID ? `${testID}-body` : 'action-sheet-body',
    } as ViewProps,
    header,
    hasHeader && (hasActions || hasCustomContent) ? (
      <Divider
        className={semanticClassName(classNames, 'actionDivider')}
        style={styles?.actionDivider}
      />
    ) : null,
    actionList,
    customContent,
    cancel,
  )
}
