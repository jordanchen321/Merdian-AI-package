import { createElement, type ReactNode } from 'react'

import { registry } from './registry'
import { resolveBinding } from './resolveDataPath'
import type { UiNode, UiTree } from './types'

export function renderUiTree(tree: UiTree, data: unknown): ReactNode {
  return renderNode(tree.root, data, 'root')
}

function renderNode(node: UiNode, data: unknown, key: string): ReactNode {
  const def = registry[node.component]

  if (def.kind === 'layout') {
    return createElement(
      def.Component,
      { ...node.props, key },
      node.children.map((child, index) => renderNode(child, data, `${key}.${index}`))
    )
  }

  if (def.kind === 'content') {
    return createElement(def.Component, { ...node.props, key })
  }

  const resolved = resolveBinding(data, node)
  if (!resolved.ok) return null
  return createElement(def.Component, { ...node.props, data: resolved.value, key })
}
