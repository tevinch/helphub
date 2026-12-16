import '@blocknote/core/style.css'
import { BlockNoteEditor, BlockNoteSchema, createCodeBlockSpec } from '@blocknote/core'
import { options, highlighting, resolveLanguage } from './languages.js'

const schema = BlockNoteSchema.create().extend({
  blockSpecs: { codeBlock: createCodeBlockSpec(options) },
})

const sample = [
  { type: 'paragraph', content: 'Check the change before merging.' },
  { type: 'codeBlock', props: { language: 'patch' },
    content: 'diff --git a/a.txt b/a.txt\n--- a/a.txt\n+++ b/a.txt\n@@ -1 +1 @@\n-before\n+after' },
  { type: 'codeBlock', props: { language: 'bash' }, content: 'echo "$HOME"' },
  { type: 'codeBlock', props: { language: 'js' }, content: 'const value = 42' },
  { type: 'codeBlock', props: { language: 'unlisted' }, content: 'Keep this line.' },
]

// Normalize incoming top-level code blocks before handing them to the editor.
const blocks = JSON.parse(sessionStorage.getItem('review-sample') ?? 'null') ?? sample
const initialContent = blocks.map(block => block.type !== 'codeBlock' ? block : {
  ...block, props: { ...block.props, language: resolveLanguage(block.props.language) },
})
const editor = BlockNoteEditor.create({ schema, extensions: [highlighting], initialContent })
editor.mount(document.querySelector('#editor'))
document.querySelector('#save').onclick = () => {
  sessionStorage.setItem('review-sample', JSON.stringify(editor.document))
}
