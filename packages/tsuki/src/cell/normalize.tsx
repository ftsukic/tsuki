import { Children, Fragment, isValidElement } from 'react'
import type { ReactNode } from 'react'
import { renderTextContent } from '../text/render-text'
import type { TextProps } from '../text'

interface FragmentProps {
  children?: ReactNode
}

export function hasContent(node: ReactNode): boolean {
  if (node == null || typeof node === 'boolean' || node === '') return false
  if (Array.isArray(node)) return node.some(hasContent)
  if (isValidElement<FragmentProps>(node) && node.type === Fragment) {
    return hasContent(node.props.children)
  }
  return true
}

export function renderCellText(node: ReactNode, props: TextProps): ReactNode {
  return renderTextContent(node, props as TextProps & { className?: string })
}

export function flattenGroup(
  children: ReactNode,
  prefix = '',
): { child: ReactNode; key: string }[] {
  return Children.toArray(children).flatMap((child, index) => {
    const key = `${prefix}/${isValidElement(child) ? child.key : index}`
    if (isValidElement<FragmentProps>(child) && child.type === Fragment) {
      return flattenGroup(child.props.children, key)
    }
    return [{ child, key }]
  })
}
