import assert from 'node:assert/strict'
import { permit, other } from './src/site/rules.ts'
import { rules, details, visible, unchanged } from './src/cart/rules.ts'

assert.equal(permit({ open: true, closed: true }), false)
assert.equal(permit({ open: false, closed: true }), true)
assert.equal(permit({ open: true, closed: false }), true)
assert.deepEqual(other, ['alpha', 'beta'])
assert.deepEqual(unchanged, ['low', 'medium'])
assert.deepEqual(rules, ['below', 'edited', 'above'])
assert.deepEqual(details, { name: 'Item', label: 'Cart' })
assert.deepEqual(visible, ['edited'])
