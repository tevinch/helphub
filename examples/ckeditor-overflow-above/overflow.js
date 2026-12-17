import { DropdownView } from 'ckeditor5'

export function openOverflowAbove(toolbar) {
  const position = toolbar.locale.uiLanguageDirection === 'rtl' ? 'ne' : 'nw'

  // Standard grouping puts the overflow beside itemsView. Regular
  // dropdowns live inside itemsView, one level further down.
  function setPosition(view) {
    if (view instanceof DropdownView) view.panelPosition = position
  }

  for (const child of toolbar.children) setPosition(child)
  toolbar.listenTo(toolbar.children, 'add', (_event, child) => setPosition(child))
}
