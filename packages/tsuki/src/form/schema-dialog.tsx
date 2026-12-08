import React, { useCallback, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { Dialog } from '../dialog'
import type { DialogProps } from '../dialog'
import type { FormValues } from './engine'
import { SchemaForm } from './schema-form'
import type { SchemaFormProps } from './schema-form'
import type { SchemaFormInstance } from './use-schema-form'

export interface SchemaDialogProps extends Omit<
  DialogProps,
  'children' | 'onConfirm' | 'visible' | 'defaultVisible' | 'onVisibleChange'
> {
  form: SchemaFormInstance
  onConfirm: (values: FormValues) => unknown | Promise<unknown>
  visible?: boolean
  defaultVisible?: boolean
  onVisibleChange?: (visible: boolean) => void
  formProps?: Omit<SchemaFormProps, 'form' | 'onSubmit'>
  children?: ReactNode
  onError?: (error: unknown) => void
}

export function SchemaDialog({
  form,
  onConfirm,
  visible,
  defaultVisible = false,
  onVisibleChange,
  formProps,
  children,
  onError,
  beforeClose: userBeforeClose,
  ...dialogProps
}: SchemaDialogProps) {
  const [internalVisible, setInternalVisible] = useState(defaultVisible)
  const isVisible = visible ?? internalVisible
  const setVisible = useCallback(
    (next: boolean) => {
      if (visible === undefined) setInternalVisible(next)
      onVisibleChange?.(next)
    },
    [onVisibleChange, visible],
  )
  const submittingVersion = useSyncExternalStore(
    form.subscribeSubmitting,
    form.getSubmittingVersion,
    () => 0,
  )
  const submit = form.handleSubmit(async (values) => {
    await onConfirm(values)
    setVisible(false)
  }, onError)
  const beforeClose = useCallback(
    async (reason: 'confirm' | 'cancel' | 'overlay' | 'back') => {
      if (reason === 'confirm') {
        await submit()
        return false
      }
      return userBeforeClose?.(reason)
    },
    [submit, userBeforeClose],
  )
  return (
    <Dialog
      {...dialogProps}
      visible={isVisible}
      onVisibleChange={setVisible}
      beforeClose={beforeClose}
      confirmButtonDisabled={form.submitting || (submittingVersion > 0 && form.submitting)}
    >
      <SchemaForm form={form} {...formProps}>
        {children}
      </SchemaForm>
    </Dialog>
  )
}
