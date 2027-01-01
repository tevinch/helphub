import '@ionic/core/css/core.css'
import '@ionic/core/css/normalize.css'
import '@ionic/core/css/typography.css'
import { initialize } from '@ionic/core/components'
import { defineCustomElement as app } from '@ionic/core/components/ion-app.js'
import { defineCustomElement as modal } from '@ionic/core/components/ion-modal.js'
import { defineCustomElement as input } from '@ionic/core/components/ion-input.js'

initialize()
app()
modal()
input()
const $ = selector => document.querySelector(selector)
const sheet = $('ion-modal')
const field = $('ion-input')
const clear = $('#clear')
const resize = $('#resize')
const sizes = [0.5, 1]
sheet.breakpoints = [0, ...sizes]
sheet.initialBreakpoint = sizes[0]
sheet.handle = false
field.clearInput = false

// Replace both messages together when the application locale changes.
function labels(messages) {
  clear.setAttribute('aria-label', messages.clear)
  resize.setAttribute('aria-label', messages.resize)
}
labels({ clear: 'Clear filter', resize: 'Resize sheet' })
$('#words').onclick = () => labels({
  clear: 'Clear search filter', resize: 'Resize sheet containing filters'
})

let filter = ''
function write(value) {
  filter = value
  field.value = filter
  $('output').textContent = filter
  clear.hidden = !filter || field.disabled || field.readonly
}

field.addEventListener('ionInput', event => write(event.detail.value ?? ''))
new MutationObserver(() => write(filter)).observe(field, {
  attributes: true, attributeFilter: ['readonly', 'disabled']
})
clear.onclick = async () => {
  if (field.disabled || field.readonly) return
  write('')
  await field.setFocus()
}

let moving = false
resize.onclick = async () => {
  if (moving) return
  moving = true
  try {
    const current = await sheet.getCurrentBreakpoint()
    await sheet.setCurrentBreakpoint(sizes[(sizes.indexOf(current) + 1) % sizes.length])
  } finally {
    moving = false
  }
}
$('#open').onclick = () => sheet.present()
$('#close').onclick = () => sheet.dismiss()
