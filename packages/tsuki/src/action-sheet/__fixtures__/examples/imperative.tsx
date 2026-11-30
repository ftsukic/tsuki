/**
 * @title Imperative APIs
 * @description Opens sheets with useActionSheet and a Root-bound service.
 */
import {
  ActionSheetServiceBridge,
  Button,
  Space,
  createActionSheetService,
  useActionSheet,
} from '@ftsukic/tsuki'

const actionSheetService = createActionSheetService()

export default function Imperative() {
  const actionSheet = useActionSheet()
  return (
    <>
      <ActionSheetServiceBridge service={actionSheetService} />
      <Space wrap>
        <Button
          onPress={() => {
            void actionSheet.show({
              title: 'In-tree controller',
              actions: [{ name: 'Selected through useActionSheet' }],
            })
          }}
        >
          useActionSheet
        </Button>
        <Button
          variant="outlined"
          onPress={() => {
            void actionSheetService.show({
              title: 'Root-bound service',
              actions: [{ name: 'Selected through the service' }],
            })
          }}
        >
          Service
        </Button>
      </Space>
    </>
  )
}
