import { Node, type JSONContent } from '@tiptap/core'
import { StarterKit } from '@tiptap/starter-kit'
import { renderToReactElement } from '@tiptap/static-renderer/pm/react'
import { defineNodeMapping } from './typed-mapping.js'

type Variant = 'info' | 'warn'

export type CustomNodes =
  | { type: 'callout'; attrs: { variant: Variant } }
  | { type: 'divider' }

const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  addAttributes() {
    return {
      variant: {
        default: 'info' satisfies Variant,
        validate(value: unknown) {
          if (value !== 'info' && value !== 'warn') {
            throw new RangeError('Unknown callout variant')
          }
        },
      },
    }
  },
  renderHTML({ HTMLAttributes }) {
    return ['section', { 'data-fallback': HTMLAttributes.variant }, 0]
  },
})

const Divider = Node.create({
  name: 'divider',
  group: 'block',
  renderHTML() {
    return ['hr', { 'data-fallback': 'divider' }]
  },
})

export const extensions = [StarterKit, Callout, Divider]

export const nodeMapping = defineNodeMapping<CustomNodes>()({
  callout: ({ node, children }) => <aside data-variant={node.attrs.variant}>{children}</aside>,
  divider: ({ node }) => <hr data-node={node.type.name} />,
})

export function renderDocument(content: JSONContent) {
  return renderToReactElement({
    content,
    extensions,
    staticEditorOptions: { textDirection: 'rtl' },
    options: { nodeMapping },
  })
}
