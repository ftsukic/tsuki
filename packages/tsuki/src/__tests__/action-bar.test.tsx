import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { render, screen } from '@testing-library/react-native'
import { StyleSheet, Text as NativeText } from 'react-native'
import type { View } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { ActionBar, Button, ConfigProvider, TsukiProvider } from '..'

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

describe('ActionBar', () => {
  it('renders a fixed row of actions with default tokens and the bottom safe area', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    await render(
      <SafeAreaInsetsContext.Provider value={{ top: 44, bottom: 34, left: 0, right: 0 }}>
        <TsukiProvider scheme="light">
          <ActionBar ref={ref} testID="action-bar">
            <Button variant="secondary">Cancel</Button>
            <Button>Save</Button>
          </ActionBar>
        </TsukiProvider>
      </SafeAreaInsetsContext.Provider>,
    )

    expect(ref.current).not.toBeNull()
    expect(flatten(screen.getByTestId('action-bar').props.style)).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: '#ffffff',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: '#E5E6EB',
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 42,
    })
    expect(flatten(screen.getByTestId('action-bar-content').props.style)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    })
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: 'Save' })).toBeOnTheScreen()
  })

  it('supports safe area, border, shadow, gap, background, and dark theme options', async () => {
    await render(
      <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 34, left: 0, right: 0 }}>
        <TsukiProvider scheme="dark">
          <ActionBar
            testID="action-bar"
            safeAreaInsetBottom={false}
            bordered={false}
            shadow
            gap={20}
            backgroundColor="#123456"
          >
            <NativeText>Back</NativeText>
            <NativeText>Continue</NativeText>
          </ActionBar>
        </TsukiProvider>
      </SafeAreaInsetsContext.Provider>,
    )

    expect(flatten(screen.getByTestId('action-bar').props.style)).toMatchObject({
      backgroundColor: '#123456',
      borderTopWidth: 0,
      borderTopColor: '#3A3A3C',
      paddingBottom: 8,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: -1 },
      shadowOpacity: 0.08,
      shadowRadius: 2,
      elevation: 2,
    })
    expect(flatten(screen.getByTestId('action-bar-content').props.style).gap).toBe(20)
  })

  it('applies class names, theme tokens, semantic slots, and root style precedence', async () => {
    await render(
      <TsukiProvider scheme="light">
        <ConfigProvider
          theme={{
            components: {
              ActionBar: {
                backgroundColor: '#f0f0f0',
                borderColor: '#111111',
                paddingHorizontal: 20,
                paddingTop: 10,
                paddingBottom: 6,
                gap: 16,
              },
            },
          }}
        >
          <ActionBar
            testID="action-bar"
            className="mx-2"
            classNames={{ root: 'rounded-t-lg', content: 'justify-between' }}
            styles={{ root: { margin: 4 }, content: { gap: 5, paddingLeft: 3 } }}
            style={{ margin: 8, paddingHorizontal: 4 }}
          >
            {['Edit ', 2]}
          </ActionBar>
        </ConfigProvider>
      </TsukiProvider>,
    )

    const root = screen.getByTestId('action-bar')
    const content = screen.getByTestId('action-bar-content')
    expect(root.props.className).toContain('mx-2')
    expect(root.props.className).toContain('rounded-t-lg')
    expect(flatten(root.props.style)).toMatchObject({
      backgroundColor: '#f0f0f0',
      borderTopColor: '#111111',
      paddingTop: 10,
      paddingBottom: 6,
      paddingHorizontal: 4,
      margin: 8,
    })
    expect(content.props.className).toContain('justify-between')
    expect(flatten(content.props.style)).toMatchObject({ gap: 5, paddingLeft: 3 })
    expect(screen.getByText('Edit 2')).toBeOnTheScreen()
  })
})
