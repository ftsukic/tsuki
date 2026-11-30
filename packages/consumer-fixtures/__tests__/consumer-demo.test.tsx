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

it('renders the shared scenarios for all fourteen v2 component families', async () => {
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
    'consumer-portal-toggle',
    'consumer-dialog-trigger',
    'consumer-dialog-service-trigger',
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

  await fireEvent.press(screen.getByTestId('consumer-dialog-service-trigger'))
  expect(screen.getByText('Service Dialog')).toBeTruthy()
  expect(screen.getByText('Opened via useDialog()')).toBeTruthy()
})
