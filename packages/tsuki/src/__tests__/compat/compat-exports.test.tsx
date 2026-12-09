import { fireEvent, render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import type { ComponentRef } from 'react'
import { StyleSheet, Text as NativeText } from 'react-native'
import type { Pressable as NativePressable } from 'react-native'
import { Flex, Pressable, SwipeCell, SwipeCellGroup, TsukiProvider, useToken } from '../..'
import type { LegacyToken } from '../..'

function TokenProbe({ onToken }: { onToken: (token: LegacyToken) => void }) {
  const { token } = useToken()
  onToken(token)
  return null
}

describe('legacy useToken compatibility', () => {
  it('maps semantic and component tokens to the beta.1 shape', async () => {
    let captured: LegacyToken | undefined

    await render(
      <TsukiProvider
        scheme="dark"
        theme={{
          semantic: { colorPrimary: '#123456', colorDanger: '#654321' },
          components: {
            Cell: { fontSize: 13, largeFontSize: 15, lineHeight: 21 },
            Input: { height: 52 },
          },
        }}
      >
        <TokenProbe
          onToken={(token) => {
            captured = token
          }}
        />
      </TsukiProvider>,
    )

    expect(captured).toMatchObject({
      colorPrimary: '#123456',
      colorError: '#654321',
      colorDanger: '#654321',
      colorBgLayout: '#17171A',
      colorBgContainer: '#232324',
      controlHeight: 52,
      controlHeightLG: 52,
      fontSize: 13,
      fontSizeLG: 15,
      lineHeight: 21,
      lineHeightLG: 21,
      isDark: true,
    })
  })

  it('falls back to the light default theme without a provider', async () => {
    let captured: LegacyToken | undefined

    await render(
      <TokenProbe
        onToken={(token) => {
          captured = token
        }}
      />,
    )

    expect(captured).toMatchObject({
      colorPrimary: '#165DFF',
      colorText: '#1D2129',
      colorBgLayout: '#ffffff',
      controlHeight: 44,
      isDark: false,
    })
  })
})

describe('legacy Flex compatibility', () => {
  it('maps layout props into the root style', async () => {
    await render(
      <Flex
        testID="flex"
        flexDirection="column"
        gap={12}
        align="center"
        justify="space-between"
        wrap
        style={{ margin: 4 }}
      />,
    )

    expect(StyleSheet.flatten(screen.getByTestId('flex').props.style)).toMatchObject({
      flexDirection: 'column',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      margin: 4,
    })
  })

  it('keeps the beta.1 direction alias working', async () => {
    await render(<Flex testID="flex" direction="column" align="stretch" />)

    expect(StyleSheet.flatten(screen.getByTestId('flex').props.style)).toMatchObject({
      flexDirection: 'column',
      flexWrap: 'nowrap',
      alignItems: 'stretch',
    })
  })
})

describe('legacy Pressable compatibility', () => {
  it('forwards native props, ref and onPress', async () => {
    const onPress = jest.fn()
    const ref = createRef<ComponentRef<typeof NativePressable>>()
    const hitSlop = { top: 4, bottom: 4, left: 4, right: 4 }
    await render(
      <Pressable
        ref={ref}
        testID="pressable"
        accessibilityRole="button"
        accessibilityLabel="Open"
        disabled={false}
        hitSlop={hitSlop}
        onPress={onPress}
        style={{ padding: 8 }}
      >
        <NativeText>Open</NativeText>
      </Pressable>,
    )

    const pressable = screen.getByTestId('pressable')
    expect(pressable.props).toMatchObject({
      accessibilityRole: 'button',
      accessibilityLabel: 'Open',
      hitSlop,
    })
    expect(pressable.props.accessibilityState).toMatchObject({ disabled: false })
    expect(StyleSheet.flatten(pressable.props.style)).toMatchObject({ padding: 8 })
    expect(ref.current).not.toBeNull()

    fireEvent.press(pressable)
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('legacy SwipeCell compatibility', () => {
  it('renders content and action items inside a group', async () => {
    await render(
      <TsukiProvider scheme="light">
        <SwipeCellGroup testID="group">
          <SwipeCell
            testID="cell"
            closeOnActionPress
            rightActions={[{ key: 'delete', text: 'Delete', color: 'danger', onPress: jest.fn() }]}
          >
            <NativeText>Conversation</NativeText>
          </SwipeCell>
        </SwipeCellGroup>
      </TsukiProvider>,
    )

    expect(screen.getByTestId('group')).toBeTruthy()
    expect(screen.getByText('Conversation')).toBeTruthy()
    expect(screen.getByText('Delete', { includeHiddenElements: true })).toBeTruthy()
    expect(screen.getByTestId('cell-right-action', { includeHiddenElements: true })).toBeTruthy()
  })
})
