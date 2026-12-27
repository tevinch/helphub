import test from 'node:test'
import assert from 'node:assert/strict'
import { makeTable } from './table.js'

function check({ table, picker }, ids, disabled) {
  assert.deepEqual(table.getVisibleLeafColumns().map(c => c.id), ids)
  assert.deepEqual(picker().filter(p => p.checked).map(p => p.id), ids)
  assert.deepEqual(picker().filter(p => p.disabled).map(p => p.id), disabled)
  const rows = table.getRowModel().rows
  assert.equal(rows.length, 2)
  for (const row of rows) {
    assert.deepEqual(row.getVisibleCells().map(c => [c.column.id, c.getValue()]),
      ids.map(id => [id, row.original[id]]))
  }
}

test('unrestricted control can leave only Actions', () => {
  const view = makeTable({ minimum: 0 })
  view.table.toggleAllColumnsVisible(false)
  check(view, ['actions'], ['actions'])
})

test('the last column can change and direct calls cannot hide it', () => {
  const view = makeTable()
  const { table } = view
  const changes = []
  table.atoms.columnVisibility.subscribe(() => changes.push(table.getVisibleLeafColumns().map(c => c.id)))
  check(view, ['name', 'role', 'actions'], ['actions'])
  table.getColumn('name').toggleVisibility(false)
  check(view, ['role', 'actions'], ['role', 'actions'])
  assert.equal(table.getColumn('role').getCanHide(), true)
  table.getColumn('role').toggleVisibility(false)
  check(view, ['role', 'actions'], ['role', 'actions'])
  table.getColumn('city').toggleVisibility(true)
  check(view, ['city', 'role', 'actions'], ['actions'])
  table.getColumn('role').toggleVisibility(false)
  table.toggleAllColumnsVisible(false)
  table.toggleAllColumnsVisible(false)
  check(view, ['city', 'actions'], ['city', 'actions'])
  assert.ok(changes.some(ids => ids.join() === 'city,role,actions'))
  table.toggleAllColumnsVisible(true)
  check(view, ['name', 'city', 'role', 'actions'], ['actions'])
  table.toggleAllColumnsVisible(false)
  check(view, ['name', 'actions'], ['name', 'actions'])
})

test('group toggle, saved state, replacement, reset and locked preferences', () => {
  const saved = Object.freeze({ actions: false, role: false })
  const view = makeTable({ minimum: 2, saved })
  const { table } = view
  check(view, ['name', 'city'], ['name', 'city', 'actions'])
  table.getColumn('person').toggleVisibility(false)
  check(view, ['name', 'city'], ['name', 'city', 'actions'])
  table.setColumnVisibility({ name: false, actions: true })
  check(view, ['city', 'role'], ['city', 'role', 'actions'])
  table.toggleAllColumnsVisible(false)
  check(view, ['city', 'role'], ['city', 'role', 'actions'])
  table.resetColumnVisibility(true)
  check(view, ['name', 'city', 'role'], ['actions'])
  table.getColumn('person').toggleVisibility(false)
  check(view, ['name', 'role'], ['name', 'role', 'actions'])
})

test('global permission, clamping, malformed minimum and empty preferences', () => {
  const fixed = makeTable({ enableHiding: false })
  fixed.table.toggleAllColumnsVisible(false)
  check(fixed, ['name', 'role', 'actions'], ['name', 'city', 'role', 'actions'])
  const full = makeTable({ minimum: 10, saved: { name: false, role: false, city: false } })
  full.table.toggleAllColumnsVisible(false)
  check(full, ['name', 'city', 'role', 'actions'], ['name', 'city', 'role', 'actions'])
  for (const minimum of [-1, 1.5, NaN, Infinity]) {
    assert.throws(() => makeTable({ minimum }), RangeError)
  }
})

test('an optional utility column can be hidden without satisfying the floor', async () => {
  const { visibilityPolicy } = await import('./minimum.js')
  const leaves = ['status', 'tools'].map(id => ({
    id, columnDef: { meta: { utility: id === 'tools' } }, getCanHide: () => true,
  }))
  const policy = visibilityPolicy(leaves)
  assert.deepEqual(policy.picker({}).map(x => x.disabled), [true, false])
  assert.deepEqual({ ...policy.apply({}, { status: false, tools: false }) },
    { status: true, tools: false })
})
