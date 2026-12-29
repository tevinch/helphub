import assert from 'node:assert/strict'
import test from 'node:test'
import { readDate } from './dates.mjs'

test('two digit years map to 2000–2099, omitted sections default to 01', () => {
  for (const [format, raw, iso] of [
    ['MM/YYYY', '122025', '2025-12-01'], ['MM/YY', '0199', '2099-01-01'],
    ['YYYY', '2026', '2026-01-01'], ['DD/MM/YY', '290200', '2000-02-29'],
    ['DD/MM/YYYY', '29022024', '2024-02-29'],
  ]) assert.deepEqual(readDate(format, raw), { value: iso, error: '' })
})
test('empty is optional, invalid and unfinished dates have errors', () => {
  assert.deepEqual(readDate('YYYY', ''), { value: null, error: '' })
  for (const [format, raw] of [
    ['YYYY', '0999'], ['YYYY', '202'], ['DD/MM/YY', '290225'],
    ['MM/YY', '1300'], ['MM/YYYY', '002021'], ['DD/MM/YYYY', '31042026'],
    ['DD/MM/YYYY', '29021900'], ['YYYY', '20261'],
  ]) {
    assert.equal(readDate(format, raw).value, null)
    assert.ok(readDate(format, raw).error)
  }
  assert.throws(() => readDate('MM', '02'), RangeError)
})
