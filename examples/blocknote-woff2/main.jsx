import React from 'react'
import { createRoot } from 'react-dom/client'
import { BlockNoteSchema } from '@blocknote/core'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import { createReactMathBlockSpec, createReactInlineMathSpec } from '@blocknote/math-block'
import '@blocknote/mantine/style.css'
import '@blocknote/math-block/style.css'

const schema = BlockNoteSchema.create().extend({
  blockSpecs: { mathBlock: createReactMathBlockSpec() },
  inlineContentSpecs: { math: createReactInlineMathSpec() }
})

function Notes() {
  const editor = useCreateBlockNote({
    schema,
    initialContent: [
      { type: 'paragraph', content: ['Area of a circle ', { type: 'math', content: 'A=\\pi r^2' }] },
      { type: 'mathBlock', content: 'r=\\sqrt{A/\\pi}' }
    ]
  })
  return <BlockNoteView editor={editor} />
}

createRoot(document.getElementById('root')).render(<Notes />)
