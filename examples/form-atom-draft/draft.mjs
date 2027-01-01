import { FormApi, FieldApi } from '@tanstack/form-core'

// Flat filters with primitive values. Every writer publishes a fresh snapshot.
export function openDraft(applied, {
  live = false, delay = 250, outside = 'follow',
  beforeCommit = async () => {}, onError = console.error
} = {}) {
  let base = applied.get()
  let generation = 0
  let timer
  let own
  let closed = false
  let tail = Promise.resolve()

  function schedule() {
    clearTimeout(timer)
    if (live && !closed) timer = setTimeout(() => apply().catch(onError), delay)
  }

  const form = new FormApi({
    defaultValues: base,
    listeners: { onChange: schedule },
    onSubmit: async ({ value, meta }) => {
      // handleSubmit may await validators before entering onSubmit.
      if (meta !== generation || closed) return
      const snapshot = { ...value }
      await beforeCommit(snapshot)
      if (meta !== generation || closed) return
      own = snapshot
      applied.set(snapshot)
    }
  })
  const unmount = form.mount()
  const fields = Object.fromEntries(Object.keys(base).map(name =>
    [name, new FieldApi({ form, name })]))
  const cleanups = Object.values(fields).map(field => field.mount())

  const subscription = applied.subscribe(() => {
    const next = applied.get()
    const echo = next === own
    own = undefined
    const compare = echo ? next : base
    const draft = form.state.values
    base = next
    if (!echo) {
      ++generation
      clearTimeout(timer)
    }

    // Rebase untouched fields. Preserve edits made since our submit started,
    // or (when requested) local changes relative to the previous baseline.
    form.reset(next)
    if (echo || outside === 'keep-edits') {
      for (const key of Object.keys(fields)) {
        if (!Object.is(draft[key], compare[key]) && !Object.is(draft[key], next[key])) {
          form.setFieldValue(key, draft[key], { dontRunListeners: true })
        }
      }
      if (!echo && form.state.isDirty) schedule()
    }
  })

  function apply() {
    clearTimeout(timer)
    const ticket = generation
    const result = tail.then(() => {
      if (!closed && ticket === generation) return form.handleSubmit(ticket)
    })
    tail = result.catch(() => {})
    return result
  }

  function discard() {
    ++generation
    clearTimeout(timer)
    form.reset(applied.get())
  }

  function close() {
    closed = true
    discard()
    subscription.unsubscribe()
    cleanups.forEach(cleanup => cleanup())
    unmount()
  }

  return { fields, form, apply, discard, close }
}
