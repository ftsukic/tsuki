/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { cleanup, fireEvent, render, screen } from '@testing-library/react-native'
import { TsukiProvider } from '@ftsukic/tsuki'
import type { ThemeScopeKind, ThemeScopeRenderer } from '@ftsukic/tsuki'
import { View } from 'react-native'
import { ConsumerDemo } from '../src'

const onCycleAppearance = jest.fn()
const observedScopeKinds = new Set<ThemeScopeKind>()

const renderThemeScope: ThemeScopeRenderer = ({ theme, kind, children }) => {
  observedScopeKinds.add(kind)
  return (
    <View
      style={
        kind === 'root' ? { flex: 1, backgroundColor: theme.semantic.colorBackground } : undefined
      }
    >
      {children}
    </View>
  )
}

function App({ disableMotion = false }: { disableMotion?: boolean }) {
  return (
    <TsukiProvider
      renderThemeScope={renderThemeScope}
      scheme="light"
      theme={disableMotion ? { motion: { enabled: false } } : undefined}
    >
      <ConsumerDemo
        appearance="system"
        scheme="light"
        title="Tsuki NativeWind consumer"
        onCycleAppearance={onCycleAppearance}
      />
    </TsukiProvider>
  )
}

afterEach(async () => {
  await cleanup()
  onCycleAppearance.mockClear()
  observedScopeKinds.clear()
})

it('renders the shared scenarios for all twenty v2 component families', async () => {
  await render(<App />)

  for (const testID of [
    'consumer-demo-scroll',
    'root-button',
    'root-input',
    'root-text',
    'nested-primary',
    'space-gap',
    'divider-default',
    'surface-default',
    'card-simple',
    'cell-group',
    'overlay-scenarios',
    'consumer-loading',
    'consumer-selection-controls',
    'consumer-switch',
    'consumer-checkbox-group',
    'consumer-radio-group',
    'consumer-portal-toggle',
    'consumer-dialog-trigger',
    'consumer-dialog-service-trigger',
    'consumer-actionsheet-trigger',
    'consumer-actionsheet-hook-trigger',
    'consumer-toast-trigger',
    'consumer-toast-hook-trigger',
    'consumer-popup-trigger',
    'consumer-circle-button',
    'consumer-popover-trigger',
    'consumer-tooltip-trigger',
  ]) {
    expect(screen.getByTestId(testID)).toBeTruthy()
  }
  expect(screen.getByText('Icon presses: 0')).toBeTruthy()
  expect(screen.getByTestId('nested-primary').props.children).toContain('#7c3aed')
  expect(observedScopeKinds.has('root')).toBe(true)
  expect(observedScopeKinds.has('scope')).toBe(true)
})

it('renders and updates Switch, CheckboxGroup, and RadioGroup in consumer scopes', async () => {
  await render(<App />)

  const switchControl = screen.getByRole('switch', { name: 'Consumer setting switch' })
  expect(switchControl.props.accessibilityState.checked).toBe(false)
  expect(screen.getByTestId('consumer-switch-track').props.style[0]).toMatchObject({
    width: 52,
    height: 26,
  })
  expect(screen.getByTestId('consumer-switch-track').props.className).toContain(
    'border-tsuki-border',
  )

  await fireEvent.press(switchControl)
  expect(
    screen.getByRole('switch', { name: 'Consumer setting switch' }).props.accessibilityState
      .checked,
  ).toBe(true)

  await fireEvent.press(screen.getByRole('checkbox', { name: 'Push updates' }))
  expect(
    screen.getByRole('checkbox', { name: 'Push updates' }).props.accessibilityState.checked,
  ).toBe(true)

  await fireEvent.press(screen.getByRole('radio', { name: 'Weekly summary' }))
  expect(
    screen.getByRole('radio', { name: 'Weekly summary' }).props.accessibilityState.selected,
  ).toBe(true)
})

it('keeps theme controls and component interactions active', async () => {
  await render(<App />)

  await fireEvent.press(screen.getByTestId('scheme-toggle'))
  await fireEvent.press(screen.getByTestId('cell-action'))
  await fireEvent.press(screen.getByText('Save card'))
  await fireEvent.press(screen.getByTestId('surface-padding-toggle'))
  await fireEvent.press(screen.getByTestId('divider-thickness-toggle'))
  await fireEvent.press(screen.getByTestId('space-gap-toggle'))

  expect(onCycleAppearance).toHaveBeenCalledTimes(1)
  expect(screen.getByText('Count: 1')).toBeTruthy()
  expect(screen.getByText('Card saved')).toBeTruthy()
  expect(screen.getByText('Change surface padding (20)')).toBeTruthy()
  expect(screen.getByText('Change divider thickness (7)')).toBeTruthy()
  expect(screen.getByText('Change Space gap (19)')).toBeTruthy()
})

it('mounts overlay and floating components through root and named theme scopes', async () => {
  await render(<App disableMotion />)

  await fireEvent.press(screen.getByTestId('consumer-portal-toggle'))
  expect(screen.getByTestId('consumer-portal-content')).toBeTruthy()

  await fireEvent.press(screen.getByTestId('consumer-dialog-trigger'))
  expect(screen.getByText('Consumer Dialog')).toBeTruthy()
  expect(screen.getByText('Themed dialog inside consumer')).toBeTruthy()
  expect(observedScopeKinds.has('overlay')).toBe(true)
  await fireEvent.press(screen.getByText('Cancel'))
  expect(screen.queryByText('Consumer Dialog')).toBeNull()

  await fireEvent.press(screen.getByTestId('consumer-popup-trigger'))
  expect(screen.getByText('Consumer bottom popup')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('consumer-popup-dismiss'))
  expect(screen.queryByText('Consumer bottom popup')).toBeNull()

  await fireEvent.press(screen.getByTestId('consumer-popover-trigger'))
  expect(
    screen.getByTestId('consumer-popover-content', { includeHiddenElements: true }),
  ).toBeTruthy()

  await fireEvent.press(screen.getByTestId('consumer-tooltip-trigger'))
  expect(screen.getByText('Consumer tooltip hint', { includeHiddenElements: true })).toBeTruthy()

  await fireEvent.press(screen.getByTestId('consumer-toast-trigger'))
  expect(screen.getByText('Toast from declarative API')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('consumer-toast'))

  await fireEvent.press(screen.getByTestId('consumer-toast-hook-trigger'))
  expect(screen.getByText('Toast from useToast')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('consumer-toast-hook'))

  await fireEvent.press(screen.getByTestId('consumer-actionsheet-trigger'))
  expect(screen.getByText('Consumer ActionSheet')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('consumer-actionsheet-action-0'))
  expect(screen.queryByText('Consumer ActionSheet')).toBeNull()

  await fireEvent.press(screen.getByTestId('consumer-dialog-service-trigger'))
  expect(screen.getByText('Service Dialog')).toBeTruthy()
  expect(screen.getByText('Opened via useDialog()')).toBeTruthy()
})

it('opens and selects an action through the Root-bound ActionSheet hook', async () => {
  await render(<App disableMotion />)

  await fireEvent.press(screen.getByTestId('consumer-actionsheet-hook-trigger'))
  expect(screen.getByText('Hook ActionSheet')).toBeTruthy()
  await fireEvent.press(screen.getByTestId('action-sheet-action-0'))
})
