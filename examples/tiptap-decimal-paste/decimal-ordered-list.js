import { OrderedList, parsePlainTextOrderedListPaste } from '@tiptap/extension-list/ordered-list'
import { Plugin } from '@tiptap/pm/state'

export const DecimalOrderedList = OrderedList.extend({
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handlePaste(view, event) {
            const clipboard = event.clipboardData
            if (clipboard?.getData('text/html').trim() || view.state.selection.$from.parent.type.spec.code) {
              return false
            }

            const text = clipboard?.getData('text/plain')
            const list = text && parsePlainTextOrderedListPaste(text)
            if (!list || list.attrs?.type) return false

            const node = view.state.schema.nodeFromJSON(list)
            view.dispatch(view.state.tr.replaceSelectionWith(node))
            return true
          },
        },
      }),
    ]
  },
})
