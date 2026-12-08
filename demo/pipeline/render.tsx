import { createElement, type ReactNode } from 'react'

import { registry } from './registry'
import { resolveDataPath } from './resolveDataPath'
import type { UiNode, UiTree } from './types'

/**
 * Walks the validated tree top to bottom and returns React elements.
 * Keys come from each node's position, so a re-render against moved data diffs
 * instead of remounting.
 */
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

  const resolved = node.dataPath === null ? null : resolveDataPath(data, node.dataPath)
  if (resolved === null || !resolved.ok) return null
  return createElement(def.Component, { ...node.props, data: resolved.value, key })
}
