import React from 'react'
import type { ComponentType } from 'react'
import { SchemaForm } from './schema-form'
import type { SchemaFormProps } from './schema-form'
import { SchemaDialog } from './schema-dialog'
import type { SchemaDialogProps } from './schema-dialog'
import { FormProvider } from './context'
import type { FormProviderProps, SchemaComponents } from './context'
import type { FormErrorDisplay } from './store'
import type { FormFieldSchema, FormSchema } from './engine'
import { useSchemaForm as useBaseSchemaForm } from './use-schema-form'
import type { SchemaFormInstance, UseSchemaFormOptions } from './use-schema-form'
import { useSubmit as useBaseSubmit } from './use-schema-form'
import type { FormValues } from './engine'

export interface CreateSchemaFormOptions<C extends SchemaComponents> {
  components?: C
  onError?: FormProviderProps['onError']
  onNavigate?: FormProviderProps['onNavigate']
  errorDisplay?: FormErrorDisplay
}
export type TypedFormField<C extends SchemaComponents> = FormFieldSchema & {
  is?:
    | keyof C
    | 'input'
    | 'textarea'
    | 'radio'
    | 'checkbox'
    | 'switch'
    | 'segmented'
    | 'picker'
    | 'date-picker'
    | 'calendar'
    | 'cell'
    | 'group'
}
export type TypedFormSchema<C extends SchemaComponents> = Record<string, TypedFormField<C>>

export function createSchemaForm<C extends SchemaComponents = SchemaComponents>(
  options: CreateSchemaFormOptions<C> = {},
) {
  function useSchemaForm(
    schema: TypedFormSchema<C> | (() => TypedFormSchema<C>),
    formOptions?: UseSchemaFormOptions,
  ): SchemaFormInstance & {
    useSubmit: (
      onValid: (values: FormValues) => unknown | Promise<unknown>,
      onError?: (error: unknown) => void,
    ) => ReturnType<typeof useBaseSubmit>
  } {
    const form = useBaseSchemaForm(schema as FormSchema | (() => FormSchema), {
      ...formOptions,
      onError: formOptions?.onError ?? options.onError,
      errorDisplay: formOptions?.errorDisplay ?? options.errorDisplay,
    })
    return Object.assign(form, {
      useSubmit: (
        onValid: (values: FormValues) => unknown | Promise<unknown>,
        onError?: (error: unknown) => void,
      ) => useBaseSubmit(onValid, onError, form),
    })
  }
  const BoundSchemaForm = (
    props: Omit<SchemaFormProps, 'components'> & { components?: Partial<C> },
  ) => (
    <FormProvider
      components={options.components as SchemaComponents}
      onError={options.onError}
      onNavigate={options.onNavigate}
      errorDisplay={options.errorDisplay}
    >
      <SchemaForm
        {...props}
        components={{ ...options.components, ...props.components } as SchemaComponents}
      />
    </FormProvider>
  )
  const BoundSchemaDialog = (props: SchemaDialogProps) => (
    <FormProvider
      components={options.components as SchemaComponents}
      onError={options.onError}
      onNavigate={options.onNavigate}
      errorDisplay={options.errorDisplay}
    >
      <SchemaDialog {...props} />
    </FormProvider>
  )
  return {
    useSchemaForm,
    SchemaForm: BoundSchemaForm as ComponentType<
      Omit<SchemaFormProps, 'components'> & { components?: Partial<C> }
    >,
    SchemaDialog: BoundSchemaDialog,
  }
}
