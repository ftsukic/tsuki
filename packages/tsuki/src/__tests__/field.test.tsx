/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { createRef, useState } from 'react'
import type { ComponentRef } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import type { View } from 'react-native'
import { StyleSheet, Text as NativeText } from 'react-native'
import {
  ConfigProvider,
  Field,
  Picker,
  Popup,
  Switch,
  TsukiProvider,
  serializeTheme,
  useTsukiTheme,
} from '..'
import type { ResolvedTheme } from '..'

interface RenderedNode {
  type?: unknown
  props?: Record<string, unknown>
  children?: unknown[]
}

function collectRenderedNodes(root: unknown): RenderedNode[] {
  if (typeof root !== 'object' || root === null) return []
  const node = root as RenderedNode
  return [node, ...(node.children ?? []).flatMap(collectRenderedNodes)]
}

function flatten(style: unknown): Record<string, unknown> {
  return (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
}

afterEach(() => {
  cleanup()
  jest.restoreAllMocks()
})

describe('Field', () => {
  it('renders the built-in unbordered Input with label, required marker, clear action, and callbacks', async () => {
    const ref = createRef<ComponentRef<typeof View>>()
    const onChangeText = jest.fn()
    await render(
      <Field
        ref={ref}
        testID="field"
        label="Username"
        required
        clearable
        value="tsuki"
        onChangeText={onChangeText}
        placeholder="Enter username"
      />,
    )
    expect(ref.current).not.toBeNull()
    const root = screen.getByTestId('field')
    expect(flatten(root.props.style)).toMatchObject({
      minHeight: 44,
      justifyContent: 'center',
      position: 'relative',
      backgroundColor: '#F7F8FA',
      paddingHorizontal: 16,
      paddingVertical: 12,
      opacity: 1,
    })
    expect(flatten(root.props.style).borderBottomWidth).toBeUndefined()
    const divider = screen.getByTestId('field-divider', { includeHiddenElements: true })
    expect(divider.props).toMatchObject({
      accessible: false,
      pointerEvents: 'none',
    })
    expect(flatten(divider.props.style)).toMatchObject({
      position: 'absolute',
      bottom: 0,
      left: 16,
      right: 16,
      height: StyleSheet.hairlineWidth,
      backgroundColor: '#E5E6EB',
    })
    const input = screen.getByLabelText('Username')
    expect(input.props.placeholder).toBe('Enter username')
    expect(input.props.value).toBe('tsuki')
    expect(input.props.editable).not.toBe(false)
    const label = screen.getByText('Username')
    expect(label.props.className).toBeDefined()
    expect(flatten(label.props.style)).toMatchObject({
      color: '#1D2129',
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'left',
    })
    expect(flatten(screen.getByText('*').props.style)).toMatchObject({
      color: '#F53F3F',
      fontSize: 15,
      lineHeight: 22,
    })
    expect(flatten(screen.getByTestId('field-label').props.style)).toMatchObject({ width: 72 })

    const utils = collectRenderedNodes(screen.getByTestId('field-control'))
    expect(
      utils.some(
        (node) => typeof node.props?.className === 'string' && node.props.className.includes('mx-'),
      ),
    ).toBe(false)

    await fireEvent.changeText(input, 'updated')
    expect(onChangeText).toHaveBeenCalledWith('updated')

    await fireEvent.press(screen.getByTestId('field-input-clear'))
    expect(onChangeText).toHaveBeenLastCalledWith('')
  })

  it('updates uncontrolled input values and forwards common input props through inputProps', async () => {
    const onChangeText = jest.fn()
    await render(
      <Field
        label="Nickname"
        defaultValue="Guest"
        placeholder="Optional"
        maxLength={20}
        secureTextEntry={false}
        multiline
        showCount
        keyboardType="email-address"
        returnKeyType="done"
        inputProps={{ accessibilityHint: 'Enter a display name', testID: 'nickname-input' }}
        onChangeText={onChangeText}
      />,
    )
    const input = screen.getByTestId('nickname-input')
    expect(input.props.defaultValue).toBe('Guest')
    expect(input.props.maxLength).toBe(20)
    expect(input.props.multiline).toBe(true)
    expect(input.props.keyboardType).toBe('email-address')
    expect(input.props.returnKeyType).toBe('done')
    expect(input.props.accessibilityHint).toContain('Enter a display name')
    expect(screen.getByText('5/20')).toBeOnTheScreen()

    await fireEvent.changeText(input, 'Hello!!')
    expect(onChangeText).toHaveBeenCalledWith('Hello!!')
    expect(screen.getByText('7/20')).toBeOnTheScreen()
  })

  it('renders custom controls safely and supports horizontal/vertical layout and label alignment', async () => {
    const onToggle = jest.fn()
    const view = await render(
      <TsukiProvider>
        <Field
          testID="layout"
          label="Enabled"
          labelWidth={120}
          labelAlign="right"
          layout="horizontal"
          prefix="$"
          suffix="USD"
          extra={<NativeText>?</NativeText>}
          styles={{
            prefix: { paddingRight: 4 },
            suffix: { paddingLeft: 4 },
            extra: { marginLeft: 4 },
          }}
        >
          <Switch value={false} onChange={onToggle} />
        </Field>
        <Field testID="vertical" label="Address" layout="vertical" labelAlign="center">
          Safe custom text
        </Field>
      </TsukiProvider>,
    )
    expect(screen.getByText('Enabled')).toBeOnTheScreen()
    expect(screen.getByText('$')).toBeOnTheScreen()
    expect(screen.getByText('USD')).toBeOnTheScreen()
    expect(screen.getByText('?')).toBeOnTheScreen()
    expect(flatten(screen.getByTestId('layout-label').props.style).width).toBe(120)
    expect(flatten(screen.getByText('Enabled').props.style).textAlign).toBe('right')
    expect(flatten(screen.getByTestId('layout-row').props.style).flexDirection).toBe('row')
    expect(flatten(screen.getByTestId('vertical-row').props.style).flexDirection).toBe('column')
    expect(flatten(screen.getByTestId('vertical-label').props.style).marginBottom).toBe(6)
    expect(flatten(screen.getByText('Address').props.style).textAlign).toBe('center')
    expect(screen.getByText('Safe custom text')).toBeOnTheScreen()
    expect(flatten(screen.getByText('Safe custom text').props.style)).toMatchObject({
      color: '#1D2129',
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'left',
    })
    expect(screen.queryByLabelText('Address')).toBeNull()

    const utils = collectRenderedNodes(view.toJSON())
    expect(utils.some((node) => flatten(node.props?.style).paddingRight === 4)).toBe(true)
    expect(utils.some((node) => flatten(node.props?.style).paddingLeft === 4)).toBe(true)
    expect(
      utils.some(
        (node) =>
          flatten(node.props?.style).flexDirection === 'row' &&
          flatten(node.props?.style).alignItems === 'center' &&
          flatten(node.props?.style).justifyContent === 'center' &&
          flatten(node.props?.style).flexShrink === 0,
      ),
    ).toBe(true)
  })

  it('renders error and help feedback with alert semantics, status mapping, and hidden border option', async () => {
    const view = await render(
      <Field
        testID="validation"
        label="Email"
        status="warning"
        defaultValue="invalid"
        error="Please enter a valid email"
        help="Helper text"
      />,
    )
    const errorText = screen.getByText('Please enter a valid email')
    expect(flatten(errorText.props.style)).toMatchObject({
      color: '#F53F3F',
      fontSize: 12,
      lineHeight: 16,
    })
    const alert = screen.getByRole('alert')
    expect(alert.props.accessibilityRole).toBe('alert')
    expect(alert.props.accessibilityLiveRegion).toBe('polite')
    expect(flatten(screen.getByText('Helper text').props.style)).toMatchObject({
      color: '#4E5969',
    })
    expect(flatten(screen.getByTestId('validation-feedback').props.style)).toMatchObject({
      marginLeft: 84,
    })
    expect(screen.getByTestId('validation-divider', { includeHiddenElements: true })).toBeTruthy()

    await view.rerender(
      <Field testID="validation" label="Email" status="warning" help="Looks unusual" />,
    )
    expect(flatten(screen.getByText('Looks unusual').props.style).color).toBe('#FF7D00')
    expect(screen.queryByRole('alert')).toBeNull()

    await view.rerender(
      <Field testID="validation" label="Email" bordered={false} help="No border" />,
    )
    expect(screen.queryByTestId('validation-divider', { includeHiddenElements: true })).toBeNull()
  })

  it('supports pressable rows, disabled behavior, and semantic class/style precedence', async () => {
    const onPress = jest.fn()
    const view = await render(
      <Field
        testID="select"
        label="City"
        readOnly
        onPress={onPress}
        className="mx-2"
        classNames={{ root: 'p-2', control: 'rounded', label: 'font-bold' }}
        styles={{ root: { margin: 4 }, control: { backgroundColor: 'purple' } }}
        style={{ margin: 8 }}
      >
        Shanghai
      </Field>,
    )
    const button = screen.getByRole('button')
    expect(button.props.accessibilityRole).toBe('button')
    expect(button.props.className).toContain('mx-2')
    expect(button.props.className).toContain('p-2')
    expect(flatten(button.props.style)).toMatchObject({ margin: 8 })
    expect(flatten(screen.getByTestId('select-control').props.style)).toMatchObject({
      backgroundColor: 'purple',
    })
    expect(screen.getByText('Shanghai')).toBeOnTheScreen()
    expect(screen.getByText('City').props.className).toContain('font-bold')
    await fireEvent.press(button)
    expect(onPress).toHaveBeenCalledTimes(1)
    await view.unmount()

    const disabledPress = jest.fn()
    const { unmount: unmountDisabled } = await render(
      <Field testID="disabled" label="Disabled" disabled onPress={disabledPress}>
        Value
      </Field>,
    )
    const disabledRoot = screen.getByTestId('disabled')
    expect(disabledRoot.props.accessibilityState.disabled).toBe(true)
    expect(flatten(disabledRoot.props.style).opacity).toBe(0.4)
    await fireEvent.press(disabledRoot)
    expect(disabledPress).not.toHaveBeenCalled()
    await unmountDisabled()
  })

  it('enables the built-in clear action by default for single-line fields and disables it for multiline fields', async () => {
    const onChangeText = jest.fn()
    const view = await render(
      <TsukiProvider>
        <Field
          testID="default-clear-field"
          label="Default clear"
          defaultValue="Ada"
          onChangeText={onChangeText}
        />
        <Field
          testID="disabled-clear-field"
          label="No clear"
          defaultValue="Ada"
          clearable={false}
        />
        <Field
          testID="multiline-default-field"
          label="Multiline default"
          defaultValue="Ada"
          multiline
        />
        <Field
          testID="multiline-enabled-field"
          label="Multiline enabled"
          defaultValue="Ada"
          multiline
          clearable
        />
      </TsukiProvider>,
    )
    const clear = screen.getByTestId('default-clear-field-input-clear')
    expect(clear).toBeTruthy()
    await fireEvent.press(clear)
    await act(async () => {
      await Promise.resolve()
    })
    expect(onChangeText).toHaveBeenCalledWith('')
    expect(screen.queryByTestId('default-clear-field-input-clear')).toBeNull()
    expect(screen.queryByTestId('disabled-clear-field-input-clear')).toBeNull()
    expect(screen.queryByTestId('multiline-default-field-input-clear')).toBeNull()
    expect(screen.getByTestId('multiline-enabled-field-input-clear')).toBeTruthy()
    await view.unmount()
  })

  it('applies theme tokens, font scaling, serialization, and inputProps precedence', async () => {
    let resolved: ResolvedTheme | undefined
    function Probe() {
      resolved = useTsukiTheme()
      return null
    }
    await render(
      <TsukiProvider
        scheme="dark"
        theme={{ typography: { fontScale: 1.5, fontFamily: 'Example Sans' } }}
      >
        <ConfigProvider
          theme={{
            components: {
              Field: {
                labelWidth: 104,
                paddingHorizontal: 12,
                paddingVertical: 10,
              },
            },
          }}
        >
          <Probe />
          <Field
            testID="themed"
            label="Theme"
            help="Helper"
            value="top-level"
            inputProps={{
              value: 'input-props',
              defaultValue: 'ignored',
              placeholder: 'From input',
            }}
          />
        </ConfigProvider>
      </TsukiProvider>,
    )
    const root = screen.getByTestId('themed')
    expect(flatten(root.props.style)).toMatchObject({
      paddingHorizontal: 12,
      paddingVertical: 10,
    })
    expect(screen.getByLabelText('Theme').props.value).toBe('top-level')
    expect(flatten(screen.getByText('Theme').props.style)).toMatchObject({
      fontFamily: 'Example Sans',
      fontSize: 22.5,
      lineHeight: 33,
    })
    expect(flatten(screen.getByText('Helper').props.style)).toMatchObject({
      fontFamily: 'Example Sans',
      fontSize: 18,
      lineHeight: 24,
      color: '#A9AEB8',
    })
    expect(flatten(screen.getByTestId('themed-feedback').props.style)).toMatchObject({
      marginLeft: 116,
    })
    const variables = serializeTheme(resolved!)
    expect(variables).toMatchObject({
      '--tsuki-field-label-width': '104px',
      '--tsuki-field-padding-horizontal': '12px',
      '--tsuki-field-padding-vertical': '10px',
      '--tsuki-field-label-font-size': '22.5px',
      '--tsuki-field-label-line-height': '33px',
      '--tsuki-field-feedback-font-size': '18px',
      '--tsuki-field-feedback-line-height': '24px',
    })
  })

  it('renders the standard RightOutlined arrow and supports arrow/divider semantic slots', async () => {
    const view = await render(
      <TsukiProvider>
        <Field
          testID="arrow-field"
          label="City"
          showArrow
          extra={<NativeText>Extra</NativeText>}
          classNames={{ arrow: 'arrow-slot', divider: 'divider-slot' }}
          styles={{ arrow: { marginLeft: 6 }, divider: { opacity: 0.5 } }}
        >
          Beijing
        </Field>
        <Field testID="no-arrow" label="Plain" />
      </TsukiProvider>,
    )
    const arrow = screen.getByTestId('arrow-field-arrow', { includeHiddenElements: true })
    expect(arrow.props).toMatchObject({
      accessible: false,
      pointerEvents: 'none',
      className: 'arrow-slot',
    })
    expect(flatten(arrow.props.style)).toMatchObject({
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 6,
    })
    const utils = collectRenderedNodes(arrow)
    const svg = utils.find(
      (node) =>
        flatten(node.props?.style as never) &&
        node.props?.width === 16 &&
        node.props?.height === 16,
    )
    expect(svg).toBeTruthy()
    expect(utils.some((node) => node.props?.fill === '#4E5969')).toBe(true)
    expect(screen.getByText('Extra')).toBeOnTheScreen()
    const divider = screen.getByTestId('arrow-field-divider', { includeHiddenElements: true })
    expect(divider.props.className).toContain('divider-slot')
    expect(flatten(divider.props.style).opacity).toBe(0.5)
    expect(screen.queryByTestId('no-arrow-arrow', { includeHiddenElements: true })).toBeNull()
    expect(view.toJSON()).toBeTruthy()
  })

  it('aligns custom controls, scalar text, and built-in Input for controlAlign=right', async () => {
    const onChangeText = jest.fn()
    await render(
      <TsukiProvider>
        <Field testID="custom-right" label="City" controlAlign="right">
          Beijing
        </Field>
        <Field testID="custom-left" label="Country">
          China
        </Field>
        <Field
          testID="input-right"
          label="Amount"
          controlAlign="right"
          value="10"
          onChangeText={onChangeText}
        />
        <Field
          testID="input-explicit"
          label="Explicit"
          controlAlign="right"
          inputProps={{ textAlign: 'left', value: '12' }}
        />
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('custom-right-control').props.style)).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
    })
    expect(flatten(screen.getByText('Beijing').props.style)).toMatchObject({
      color: '#1D2129',
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'right',
    })
    expect(flatten(screen.getByTestId('custom-left-control').props.style).flexDirection).toBe(
      undefined,
    )
    expect(flatten(screen.getByText('China').props.style).textAlign).toBe('left')
    expect(screen.getByTestId('input-right-input').props.textAlign).toBe('right')
    expect(screen.getByTestId('input-explicit-input').props.textAlign).toBe('left')
  })

  it('aligns feedback to the input column and top-aligns labels for multiline field rows', async () => {
    const view = await render(
      <TsukiProvider>
        <Field
          testID="multi"
          label="Address"
          labelWidth={96}
          layout="horizontal"
          multiline
          help="Multiline help"
        />
        <Field testID="vertical" label="Note" layout="vertical" help="Vertical help" />
        <Field testID="no-label" help="No label help" />
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('multi-row').props.style).alignItems).toBe('flex-start')
    expect(flatten(screen.getByTestId('multi-feedback').props.style).marginLeft).toBe(108)
    expect(flatten(screen.getByTestId('vertical-row').props.style).alignItems).toBe('stretch')
    expect(flatten(screen.getByTestId('vertical-feedback').props.style).marginLeft).toBe(0)
    expect(flatten(screen.getByTestId('no-label-feedback').props.style).marginLeft).toBe(0)
    await view.unmount()

    await render(
      <TsukiProvider>
        <Field testID="single" label="Name" layout="horizontal" />
      </TsukiProvider>,
    )
    expect(flatten(screen.getByTestId('single-row').props.style).alignItems).toBe('center')
  })

  it('supports auto label width, measured feedback alignment, invalid width fallback, and labelContainer slots', async () => {
    await render(
      <TsukiProvider>
        <Field
          testID="auto-width"
          label="City"
          labelWidth="auto"
          help="Auto help"
          classNames={{ labelContainer: 'label-container-slot' }}
          styles={{ labelContainer: { paddingLeft: 4 } }}
        />
        <Field testID="fallback-width" label="Zero" labelWidth={0} help="Zero help" />
        <Field
          testID="vertical-label-slot"
          label="Vertical"
          layout="vertical"
          classNames={{ labelContainer: 'vertical-label-container' }}
          styles={{ labelContainer: { paddingTop: 2 } }}
        />
      </TsukiProvider>,
    )
    const autoLabel = screen.getByTestId('auto-width-label')
    expect(autoLabel.props.className).toContain('label-container-slot')
    expect(flatten(autoLabel.props.style)).toMatchObject({
      paddingLeft: 4,
      flexShrink: 0,
      marginRight: 12,
    })
    expect(flatten(autoLabel.props.style).width).toBeUndefined()
    expect(flatten(screen.getByTestId('auto-width-feedback').props.style).marginLeft).toBe(12)

    await act(async () => {
      autoLabel.props.onLayout?.({
        nativeEvent: { layout: { x: 0, y: 0, width: 48, height: 22 } },
      })
    })
    expect(flatten(screen.getByTestId('auto-width-feedback').props.style).marginLeft).toBe(60)
    await act(async () => {
      screen.getByTestId('auto-width-label').props.onLayout?.({
        nativeEvent: { layout: { x: 0, y: 0, width: 0, height: 22 } },
      })
    })
    expect(flatten(screen.getByTestId('auto-width-feedback').props.style).marginLeft).toBe(60)

    const fallbackLabel = screen.getByTestId('fallback-width-label')
    expect(flatten(fallbackLabel.props.style).width).toBe(72)
    expect(flatten(screen.getByTestId('fallback-width-feedback').props.style).marginLeft).toBe(84)

    const verticalLabel = screen.getByTestId('vertical-label-slot-label')
    expect(verticalLabel.props.className).toContain('vertical-label-container')
    expect(flatten(verticalLabel.props.style)).toMatchObject({
      width: '100%',
      marginBottom: 6,
      paddingTop: 2,
    })
    expect(verticalLabel.props.onLayout).toBeUndefined()
  })

  it('passes touches through the built-in Input to the row for readOnly pressable fields', async () => {
    const onPress = jest.fn()
    await render(
      <TsukiProvider>
        <Field
          testID="readonly-press"
          label="City"
          placeholder="Select city"
          value="Shanghai"
          readOnly
          showArrow
          controlAlign="right"
          onPress={onPress}
        />
        <Field testID="readonly-custom" label="Custom" readOnly onPress={onPress}>
          Shanghai
        </Field>
        <Field testID="editable-press" label="Editable" value="Shanghai" onPress={onPress} />
      </TsukiProvider>,
    )
    const control = screen.getByTestId('readonly-press-control')
    const input = screen.getByTestId('readonly-press-input')
    expect(control.props.pointerEvents).toBe('none')
    expect(input.props.pointerEvents).toBe('none')
    expect(input.props.accessible).toBe(false)

    await fireEvent.press(screen.getByTestId('readonly-press'))
    expect(onPress).toHaveBeenCalledTimes(1)
    await fireEvent.press(control)
    expect(onPress).toHaveBeenCalledTimes(2)
    await fireEvent.press(input)
    expect(onPress).toHaveBeenCalledTimes(3)

    expect(screen.getByTestId('readonly-custom-control').props.pointerEvents).toBeUndefined()
    expect(screen.getByTestId('editable-press-control').props.pointerEvents).toBeUndefined()
    expect(screen.getByTestId('editable-press-input').props.pointerEvents).toBeUndefined()
    expect(screen.getByTestId('editable-press-input').props.accessible).not.toBe(false)
  })

  it('opens a Picker popup from a readOnly Field and writes the confirmed value back', async () => {
    function CityField() {
      const [city, setCity] = useState('')
      const [pendingCity, setPendingCity] = useState('上海')
      const [visible, setVisible] = useState(false)
      return (
        <TsukiProvider>
          <Field
            testID="city-field"
            label="City"
            placeholder="Select city"
            value={city}
            readOnly
            showArrow
            controlAlign="right"
            onPress={() => {
              setPendingCity(city || '上海')
              setVisible(true)
            }}
          />
          <Popup visible={visible} onVisibleChange={setVisible} position="bottom" round>
            <Picker
              testID="city-picker"
              columns={[['上海', '北京']]}
              value={[pendingCity]}
              onConfirm={(values) => {
                setCity(String(values[0]))
                setVisible(false)
              }}
              onCancel={() => setVisible(false)}
            />
          </Popup>
        </TsukiProvider>
      )
    }
    await render(<CityField />)
    expect(screen.queryByTestId('city-picker')).toBeNull()

    await fireEvent.press(screen.getByTestId('city-field'))
    expect(await screen.findByTestId('picker-confirm')).toBeTruthy()
    expect(screen.getByTestId('city-picker')).toBeTruthy()

    await fireEvent.press(screen.getByTestId('picker-confirm'))
    await waitFor(() => expect(screen.getByTestId('city-field-input').props.value).toBe('上海'))
  })
})
