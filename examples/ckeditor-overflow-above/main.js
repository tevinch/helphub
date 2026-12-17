import {
  DecoupledEditor, Essentials, Paragraph, Heading, Bold, Italic,
  Underline, Strikethrough, Code, BlockQuote, List
} from 'ckeditor5'
import arabic from 'ckeditor5/translations/ar.js'
import 'ckeditor5/ckeditor5.css'
import { openOverflowAbove } from './overflow.js'

const params = new URLSearchParams(location.search)
const editor = await DecoupledEditor.create({
  root: { element: document.querySelector('#editor') },
  licenseKey: 'GPL',
  language: params.has('rtl') ? 'ar' : 'en',
  translations: params.has('rtl') ? [arabic] : [],
  plugins: [
    Essentials, Paragraph, Heading, Bold, Italic, Underline,
    Strikethrough, Code, BlockQuote, List
  ],
  toolbar: [
    'heading', '|', 'undo', 'redo', 'numberedList', 'bulletedList',
    'blockQuote', '|', 'strikethrough', 'code', 'underline', 'italic', 'bold'
  ]
})
const toolbar = editor.ui.view.toolbar
document.querySelector('#bar').append(toolbar.element)
if (params.has('late')) {
  const apply = document.querySelector('#apply')
  apply.hidden = false
  apply.onclick = () => {
    openOverflowAbove(toolbar)
    apply.disabled = true
  }
} else if (!params.has('default')) {
  openOverflowAbove(toolbar)
}
document.querySelector('#size').onclick = () => {
  document.querySelector('section').classList.toggle('wide')
}
