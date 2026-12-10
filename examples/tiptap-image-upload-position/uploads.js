import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import FileHandler from '@tiptap/extension-file-handler'

export function imageUploads(upload) {
  const key = new PluginKey('pendingImages')
  let nextId = 0
  const find = (set, id) => set.find(undefined, undefined, spec => spec.id === id)
  const widget = (pos, spec) => Decoration.widget(pos, spec.element, spec)

  const placeholders = Extension.create({
    name: 'pendingImages',
    addProseMirrorPlugins() {
      return [new Plugin({
        key,
        state: {
          init: () => DecorationSet.empty,
          apply(tr, before) {
            let set = before.map(tr.mapping, tr.doc)
            const action = tr.getMeta(key)
            if (!action) return set
            if (action.add) return set.add(tr.doc, [widget(action.pos, action.add)])
            const old = find(before, action.id)[0]
            set = set.remove(find(set, action.id))
            if (action.finished && old) {
              // Later members of the same paste belong after this image.
              const siblings = before.find(old.from, old.from).filter(d => d.spec.id > action.id)
              for (const sibling of siblings) {
                set = set.remove(find(set, sibling.spec.id)).add(tr.doc, [
                  widget(tr.mapping.map(old.from, 1), sibling.spec),
                ])
              }
            }
            return set
          },
        },
        props: { decorations: state => key.getState(state) },
      })]
    },
  })

  function insert(editor, file, pos) {
    const id = ++nextId
    const element = document.createElement('span')
    element.className = 'pending-image'
    element.contentEditable = 'false'
    const label = document.createElement('span')
    label.setAttribute('role', 'status')
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.textContent = 'Retry'
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.textContent = 'Remove'
    element.append(label, retry, remove)
    let controller
    const spec = { id, element, key: String(id), side: -1, stopEvent: () => true }
    editor.view.dispatch(editor.state.tr.setMeta(key, { pos, add: spec }))
    remove.onclick = () => {
      controller?.abort()
      if (!editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(key, { id }))
    }
    async function start() {
      retry.hidden = true
      label.textContent = 'Uploading ' + file.name
      controller = new AbortController()
      try {
        const src = await upload(file, controller.signal)
        if (editor.isDestroyed) return
        const current = find(key.getState(editor.state), id)[0]
        if (!current) return
        const image = editor.schema.nodes.image.create({ src, alt: file.name })
        editor.view.dispatch(editor.state.tr.insert(current.from, image).setMeta(key, { id, finished: true }))
      } catch {
        if (controller.signal.aborted || editor.isDestroyed) return
        label.textContent = 'Upload failed: ' + file.name
        retry.hidden = false
      }
    }
    retry.onclick = start
    start()
  }

  const handler = FileHandler.configure({
    allowedMimeTypes: ['image/png'],
    consumePasteEvent: true,
    onPaste(editor, files) {
      const { from } = editor.state.selection
      for (const file of files) insert(editor, file, from)
    },
    onDrop(editor, files, pos) {
      for (const file of files) insert(editor, file, pos)
    },
  })
  return [placeholders, handler]
}
