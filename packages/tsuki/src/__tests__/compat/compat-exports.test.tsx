import { render, screen } from '@testing-library/react-native'
import { Text as NativeText } from 'react-native'
import { SwipeCell, SwipeCellGroup, TsukiProvider } from '../..'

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
