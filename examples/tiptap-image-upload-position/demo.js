import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { imageUploads } from './uploads.js'

async function localPreview(file, signal) {
  const fail = document.querySelector('#fail')
  const shouldFail = fail.checked
  fail.checked = false
  await new Promise(resolve => setTimeout(resolve, 1500))
  signal.throwIfAborted()
  if (shouldFail) throw new Error('Requested demo failure')
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(file)
  })
}

new Editor({
  element: document.querySelector('#editor'),
  extensions: [
    StarterKit,
    Image.configure({ inline: true, allowBase64: true }),
    ...imageUploads(localPreview),
  ],
  content: '<p>First line</p><p>Left right</p><p>Last line</p>',
})
