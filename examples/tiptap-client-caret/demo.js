import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCaret from '@tiptap/extension-collaboration-caret'
import * as Y from 'yjs'
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate } from 'y-protocols/awareness'
import { caretOptions, revealPeer } from './caret.js'

const doc = new Y.Doc()
const awareness = new Awareness(doc)
const channel = new BroadcastChannel('tiptap-client-caret-example-v1')
const peers = document.querySelector('nav')
const status = document.querySelector('[role=status]')
const viewport = document.querySelector('#viewport')
const editor = new Editor({
  element: document.querySelector('#editor'),
  extensions: [
    StarterKit.configure({ undoRedo: false }),
    Collaboration.configure({ document: doc }),
    CollaborationCaret.configure(caretOptions({ awareness }, { name: 'Sam', color: '#407137' })),
  ],
})

function announce() {
  channel.postMessage({ doc: Y.encodeStateAsUpdate(doc) })
  channel.postMessage({ awareness: encodeAwarenessUpdate(awareness, [awareness.clientID]) })
}
channel.onmessage = ({ data }) => {
  if (data.doc) Y.applyUpdate(doc, data.doc, channel)
  if (data.awareness) applyAwarenessUpdate(awareness, data.awareness, channel)
  if (data.hello) announce()
}
doc.on('update', (update, origin) => {
  if (origin !== channel) channel.postMessage({ doc: update })
})
awareness.on('update', ({ added, updated, removed }, origin) => {
  if (origin === channel) return
  channel.postMessage({ awareness: encodeAwarenessUpdate(awareness, [...added, ...updated, ...removed]) })
})
function listPeers() {
  peers.replaceChildren()
  for (const [id, state] of awareness.getStates()) {
    if (id === awareness.clientID || !state.user) continue
    const button = document.createElement('button')
    button.textContent = state.user.name + ' · ' + id
    button.dataset.peer = String(id)
    button.addEventListener('click', () => {
      status.textContent = revealPeer(editor, awareness, id, viewport)
        ? 'Showing the position of ' + state.user.name + ' · ' + id
        : 'This peer has no position in this document yet.'
    })
    peers.append(button)
  }
}
awareness.on('change', listPeers)
channel.postMessage({ hello: true })
if (location.search === '?start') {
  setTimeout(() => {
    if (editor.getText().trim()) return
    editor.commands.setContent(Array.from({ length: 55 }, (_, i) => '<p>Paragraph ' + (i + 1) + '</p>').join(''))
  }, 250)
}
window.addEventListener('pagehide', () => {
  awareness.setLocalState(null)
  channel.close()
})
