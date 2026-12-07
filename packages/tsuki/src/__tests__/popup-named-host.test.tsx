import type { ReactNode } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react-native'
import { StyleSheet, Text } from 'react-native'
import { Popup, PopupSwiper, PortalHost, TsukiProvider } from '..'

jest.mock('../overlay/transition', () => {
  const React = jest.requireActual('react')
  return {
    OverlayEntryTransition: ({ entry }: { entry: { content: ReactNode; mask?: ReactNode } }) =>
      React.createElement(React.Fragment, null, entry.mask, entry.content),
  }
})

afterEach(() => cleanup())

function renderWithPortalHost(children: ReactNode) {
  return render(
    <TsukiProvider scheme="light">
      <PortalHost name="custom-host" style={{ elevation: 2, zIndex: 2 }} />
      {children}
    </TsukiProvider>,
  )
}

it('renders Popup content and mask in the named PortalHost', async () => {
  await renderWithPortalHost(
    <Popup defaultVisible portalHost="custom-host" testID="custom-popup">
      <Text>Custom popup content</Text>
    </Popup>,
  )

  const customHost = within(screen.getByTestId('tsuki-portal-host-custom-host'))
  expect(customHost.getByTestId('custom-popup-container')).toBeTruthy()
  expect(customHost.getByTestId('custom-popup-mask', { includeHiddenElements: true })).toBeTruthy()
  const layer = customHost.getByTestId('tsuki-overlay-layer-1')
  expect(layer.props).toMatchObject({
    accessibilityElementsHidden: false,
    importantForAccessibility: 'auto',
    pointerEvents: 'box-none',
  })
  expect(StyleSheet.flatten(layer.props.style)).toMatchObject({ zIndex: 1, elevation: 1 })
  expect(
    StyleSheet.flatten(screen.getByTestId('tsuki-portal-host-custom-host').props.style),
  ).toMatchObject({ zIndex: 2, elevation: 2 })
  expect(
    within(screen.getByTestId('tsuki-overlay-host')).queryByTestId('custom-popup-mask'),
  ).toBeNull()
  expect(
    within(screen.getByTestId('tsuki-overlay-host')).queryByTestId('custom-popup-container'),
  ).toBeNull()
})

it('keeps Popup on the root OverlayHost when portalHost is omitted', async () => {
  await renderWithPortalHost(
    <Popup defaultVisible testID="root-popup">
      <Text>Root popup content</Text>
    </Popup>,
  )

  const rootHost = within(screen.getByTestId('tsuki-overlay-host'))
  expect(rootHost.getByTestId('root-popup-container')).toBeTruthy()
  expect(rootHost.getByTestId('root-popup-mask', { includeHiddenElements: true })).toBeTruthy()
  expect(
    within(
      screen.getByTestId('tsuki-portal-host-custom-host', { includeHiddenElements: true }),
    ).queryByTestId('root-popup-mask'),
  ).toBeNull()
})

it('closes a Popup in a named PortalHost after a mask press', async () => {
  const onVisibleChange = jest.fn()
  await renderWithPortalHost(
    <Popup
      defaultVisible
      onVisibleChange={onVisibleChange}
      portalHost="custom-host"
      testID="dismiss-popup"
    >
      <Text>Dismiss popup content</Text>
    </Popup>,
  )

  fireEvent.press(screen.getByTestId('dismiss-popup-mask', { includeHiddenElements: true }))
  expect(onVisibleChange).toHaveBeenCalledWith(false)
})

it('renders Popup.Swiper content and mask in the named PortalHost', async () => {
  await renderWithPortalHost(
    <PopupSwiper defaultVisible portalHost="custom-host" testID="custom-swiper">
      <Text>Custom swiper content</Text>
    </PopupSwiper>,
  )

  const customHost = within(screen.getByTestId('tsuki-portal-host-custom-host'))
  expect(customHost.getByTestId('custom-swiper-container')).toBeTruthy()
  expect(customHost.getByTestId('custom-swiper-mask', { includeHiddenElements: true })).toBeTruthy()
  expect(
    within(screen.getByTestId('tsuki-overlay-host')).queryByTestId('custom-swiper-mask'),
  ).toBeNull()
  expect(
    within(screen.getByTestId('tsuki-overlay-host')).queryByTestId('custom-swiper-container'),
  ).toBeNull()
})

it('keeps Popup.Swiper on the root OverlayHost when portalHost is omitted', async () => {
  await renderWithPortalHost(
    <PopupSwiper defaultVisible testID="root-swiper">
      <Text>Root swiper content</Text>
    </PopupSwiper>,
  )

  const rootHost = within(screen.getByTestId('tsuki-overlay-host'))
  expect(rootHost.getByTestId('root-swiper-container')).toBeTruthy()
  expect(rootHost.getByTestId('root-swiper-mask', { includeHiddenElements: true })).toBeTruthy()
  expect(
    within(
      screen.getByTestId('tsuki-portal-host-custom-host', { includeHiddenElements: true }),
    ).queryByTestId('root-swiper-mask'),
  ).toBeNull()
})

it('closes a Popup.Swiper in a named PortalHost after a mask press', async () => {
  const onVisibleChange = jest.fn()
  await renderWithPortalHost(
    <PopupSwiper
      defaultVisible
      onVisibleChange={onVisibleChange}
      portalHost="custom-host"
      testID="dismiss-swiper"
    >
      <Text>Dismiss swiper content</Text>
    </PopupSwiper>,
  )

  fireEvent.press(screen.getByTestId('dismiss-swiper-mask', { includeHiddenElements: true }))
  expect(onVisibleChange).toHaveBeenCalledWith(false)
})
