import { Editor } from '@tiptap/core'
import { Markdown } from '@tiptap/markdown'
import StarterKit from '@tiptap/starter-kit'
import { DecimalOrderedList } from './decimal-ordered-list.js'

const stock = new URLSearchParams(location.search).has('stock')
const markdown = document.querySelector('#markdown')
function update({ editor }) {
  markdown.textContent = editor.getMarkdown()
}

new Editor({
  element: document.querySelector('#editor'),
  extensions: stock
    ? [StarterKit, Markdown]
    : [StarterKit.configure({ orderedList: false }), DecimalOrderedList, Markdown],
  content: '<p>Before</p><p></p><p>After</p>',
  editorProps: {
    attributes: {
      role: 'textbox',
      'aria-label': 'Document',
      'aria-multiline': 'true',
    },
  },
  onCreate: update,
  onUpdate: update,
})
