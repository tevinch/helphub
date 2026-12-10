import { createRelativePositionFromJSON } from 'yjs'
import { ySyncPluginKey, relativePositionToAbsolutePosition } from '@tiptap/y-tiptap'

export function caretOptions(provider, profile) {
  return {
    provider,
    user: { ...profile, peerId: provider.awareness.clientID },
    render(user) {
      const caret = document.createElement('span')
      caret.dataset.peerCaret = String(user.peerId)
      caret.title = user.name
      return caret
    },
    selectionRender(user) {
      return { class: 'peer-selection', 'data-peer-selection': String(user.peerId) }
    },
  }
}

export function revealPeer(editor, awareness, clientId, viewport, field = 'default') {
  const state = awareness.getStates().get(clientId)
  const sync = ySyncPluginKey.getState(editor.state)
  const cursor = state?.lastSelection ? state.lastSelection[field] : state?.cursor
  if (!cursor?.head || !sync?.binding) return false
  const position = relativePositionToAbsolutePosition(
    sync.doc, sync.type, createRelativePositionFromJSON(cursor.head), sync.binding.mapping,
  )
  if (position == null) return false
  const caret = editor.view.coordsAtPos(position)
  const box = viewport.getBoundingClientRect()
  viewport.scrollTop += (caret.top + caret.bottom) / 2 - (box.top + box.bottom) / 2
  return true
}
