/* RNTL v14 fireEvent returns a Promise; this lint rule still assumes synchronous events. */
/* eslint-disable testing-library/no-await-sync-events */
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import * as Clipboard from 'expo-clipboard'
import TokenExplorer from '../components/token-explorer'

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }))
jest.mock('../components/v2-preview', () => {
  const React = jest.requireActual('react')
  const { TsukiProvider } = jest.requireActual('../../../packages/tsuki/src')

  return {
    V2Preview: ({ children }: { children: ReactNode }) =>
      React.createElement(TsukiProvider, { scheme: 'light' }, children),
  }
})
afterEach(async () => {
  await cleanup()
  jest.clearAllMocks()
})

it('lists the existing semantic and component tokens with Light and Dark values', async () => {
  await render(<TokenExplorer />)

  expect(await screen.findByText(/^共 \d+ 项令牌$/)).toBeTruthy()
  expect(screen.getByTestId('color-tokens')).toBeTruthy()
  expect(screen.getByTestId('token-row-color-tokens-semantic.colorPrimary')).toBeTruthy()
  expect(
    screen.getByTestId('token-row-component-tokens-components.Button.borderRadius'),
  ).toBeTruthy()
  expect(screen.getByTestId('token-row-component-tokens-components.Cell.fontSize')).toBeTruthy()
  expect(
    screen.getByTestId('token-row-component-tokens-components.Dialog.backgroundColor'),
  ).toBeTruthy()
  expect(
    screen.getByTestId('token-row-component-tokens-components.ActionSheet.borderRadius'),
  ).toBeTruthy()
  expect(
    within(screen.getByTestId('token-row-component-tokens-components.Loading.duration')).getByText(
      '当前：800 ms',
    ),
  ).toBeTruthy()
  expect(
    within(screen.getByTestId('token-row-component-tokens-components.Toast.duration')).getByText(
      '当前：2000 ms',
    ),
  ).toBeTruthy()
  expect(
    within(
      screen.getByTestId('token-row-component-tokens-components.Dialog.animationDuration'),
    ).getByText('当前：200 ms'),
  ).toBeTruthy()
  expect(
    screen.getByTestId('token-row-component-tokens-components.Popup.backgroundColor'),
  ).toBeTruthy()
  expect(screen.getByTestId('token-row-component-tokens-components.Switch.width')).toBeTruthy()
  expect(screen.getByTestId('token-row-component-tokens-components.Checkbox.size')).toBeTruthy()
  expect(screen.getByTestId('token-row-component-tokens-components.Radio.dotSize')).toBeTruthy()
  expect(
    within(
      screen.getByTestId('token-row-component-tokens-components.Dialog.backgroundColor'),
    ).getByText('深色：#2E2E30'),
  ).toBeTruthy()
  expect(
    within(
      screen.getByTestId('token-row-component-tokens-components.Button.borderRadius'),
    ).getByText('当前：8 dp'),
  ).toBeTruthy()
  expect(screen.getAllByText('深色：#3C7EFF').length).toBeGreaterThan(0)
  expect(screen.getByText(/字体族与字号比例可通过全局主题的 typography 配置/)).toBeTruthy()
})

it('copies the public token name and reports the result', async () => {
  await render(<TokenExplorer />)

  await fireEvent.press(screen.getByTestId('copy-token-color-tokens-semantic-colorPrimary'))

  await waitFor(() =>
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('semantic.colorPrimary'),
  )
  expect(screen.getByText('已复制')).toBeTruthy()
})
