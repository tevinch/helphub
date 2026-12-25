import assert from 'node:assert/strict'
import { getSchema, type JSONContent } from '@tiptap/core'
import { renderToReactElement } from '@tiptap/static-renderer/pm/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { extensions, renderDocument, type CustomNodes } from './example.js'
import { defineNodeMapping } from './typed-mapping.js'

const paragraph = (text: string, bold = false): JSONContent => ({
  type: 'paragraph',
  content: [{ type: 'text', text, ...(bold ? { marks: [{ type: 'bold' }] } : {}) }],
})

const document: JSONContent = {
  type: 'doc',
  content: [
    paragraph('Before'),
    { type: 'callout', attrs: { variant: 'warn' }, content: [paragraph('Read this', true)] },
    { type: 'divider' },
    { type: 'callout', content: [paragraph('Default')] },
    paragraph('After'),
  ],
}

const untyped = renderToStaticMarkup(renderToReactElement({
  content: document,
  extensions,
  options: {
    nodeMapping: {
      calout: () => <aside data-unexpected="yes" />,
      callout: ({ node, children }) => <aside data-variant={node.attrs.varaint}>{children}</aside>,
    },
  },
}))

assert.ok(untyped.includes('<aside><p><strong>Read this</strong></p></aside>'))
assert.ok(untyped.includes('<hr data-fallback="divider"/>'))
assert.doesNotMatch(untyped, /data-variant|data-unexpected/)

const expected = '<p dir="rtl">Before</p>' +
  '<aside data-variant="warn"><p dir="rtl"><strong>Read this</strong></p></aside>' +
  '<hr data-node="divider"/>' +
  '<aside data-variant="info"><p dir="rtl">Default</p></aside>' +
  '<p dir="rtl">After</p>'

const original = structuredClone(document)
assert.equal(renderToStaticMarkup(renderDocument(document)), expected)
assert.equal(renderToStaticMarkup(renderDocument(document)), expected)
assert.deepEqual(document, original)

const partial = renderToStaticMarkup(renderToReactElement({
  content: document,
  extensions,
  options: { nodeMapping: defineNodeMapping<CustomNodes>()({ divider: () => <hr /> }) },
}))
assert.ok(partial.includes('<section data-fallback="warn"><p><strong>Read this</strong></p></section>'))
assert.ok(partial.includes('</section><hr/><section data-fallback="info">'))

const schema = getSchema(extensions)
schema.nodeFromJSON(document).check()
assert.throws(() => {
  schema.nodeFromJSON({
    type: 'doc',
    content: [{ type: 'callout', attrs: { variant: 'success' }, content: [paragraph('Bad')] }],
  }).check()
}, /Unknown callout variant/)

console.log('Type constraints, static markup, and schema checks passed.')
