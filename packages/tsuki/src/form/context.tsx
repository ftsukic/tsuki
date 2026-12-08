import { createContext, useContext } from 'react'
import type { ComponentType, ReactNode } from 'react'
import type { FormErrorDisplay } from './store'

export type SchemaComponents = Record<string, ComponentType<never>>
export interface FormProviderProps {
  children?: ReactNode
  components?: SchemaComponents
  onError?: (error: unknown) => void
  onNavigate?: (href: string, item?: unknown) => void
  errorDisplay?: FormErrorDisplay
}

export const FormContext = createContext<Omit<FormProviderProps, 'children'>>({})

export function FormProvider({ children, ...value }: FormProviderProps) {
  const parent = useContext(FormContext)
  return <FormContext.Provider value={{ ...parent, ...value }}>{children}</FormContext.Provider>
}

export function useFormConfig() {
  return useContext(FormContext)
}
