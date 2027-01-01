import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'
import { createAtom } from '@tanstack/store'
import { openDraft } from './draft.mjs'

const initial = { query: '', sort: 'newest' }
const applied = createAtom(initial)
const writes = []
const log = applied.subscribe(() => writes.push(applied.get()))
const started = Promise.withResolvers()
const release = Promise.withResolvers()
let count = 0
const desktop = openDraft(applied, {
  live: true, delay: 20,
  beforeCommit: async () => {
    if (++count === 1) { started.resolve(); await release.promise }
  }
})
const query = desktop.fields.query
const hydrated = { query: 'history', sort: 'oldest' }
applied.set(hydrated)
assert.deepEqual(desktop.form.state.values, hydrated)
query.handleChange('a')
query.handleChange('ab')
await started.promise
query.handleChange('abc')
release.resolve()
await sleep(0)
assert.equal(applied.get().query, 'ab')
assert.equal(query.state.value, 'abc')
assert.equal(desktop.form.state.isDirty, true)
await sleep(80)
assert.deepEqual(writes.map(w => w.query), ['history', 'ab', 'abc'])
assert.equal(desktop.form.state.isDirty, false)
query.handleChange('draft')
applied.set({ ...applied.get() }) // Same data as the previous submit, external write.
assert.equal(query.state.value, 'abc')
await sleep(60)
assert.equal(writes.length, 4)
desktop.close()

const mobile = openDraft(applied, { outside: 'keep-edits' })
mobile.fields.query.handleChange('local')
applied.set({ query: 'remote', sort: 'newest' })
assert.deepEqual(mobile.form.state.values, { query: 'local', sort: 'newest' })
assert.equal(mobile.form.state.isDirty, true)
mobile.discard()
assert.equal(mobile.fields.query.state.value, 'remote')
mobile.fields.query.handleChange('chosen')
assert.equal(applied.get().query, 'remote')
await mobile.apply()
assert.equal(applied.get().query, 'chosen')
assert.equal(mobile.form.state.isDirty, false)
mobile.close()

const entered = Promise.withResolvers()
const done = Promise.withResolvers()
const pending = openDraft(applied, { beforeCommit: () => { entered.resolve(); return done.promise } })
pending.fields.query.handleChange('pending')
const request = pending.apply()
await entered.promise
applied.set({ ...initial })
done.resolve()
await request
assert.deepEqual(applied.get(), initial)
assert.deepEqual(pending.form.state.values, initial)
pending.close()
log.unsubscribe()
console.log('Passed debounce, edit during commit, external replay, rebase, discard, Apply and late write')
