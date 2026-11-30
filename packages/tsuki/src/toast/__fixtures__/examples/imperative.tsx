/**
 * @title Imperative APIs
 * @description Opens Toasts using the in-tree hook and a Root-bound service.
 */
import { Button, Space, ToastServiceBridge, createToastService, useToast } from '@ftsukic/tsuki'

const toastService = createToastService()

export default function Imperative() {
  const toast = useToast()
  return (
    <>
      <ToastServiceBridge service={toastService} />
      <Space wrap>
        <Button onPress={() => toast.success({ message: 'Shown with useToast().' })}>
          useToast
        </Button>
        <Button
          variant="outlined"
          onPress={() => toastService.show({ message: 'Shown with ToastService.' })}
        >
          Service
        </Button>
      </Space>
    </>
  )
}
