import test from 'node:test'
import assert from 'node:assert/strict'
import { VuetifyDateAdapter } from 'vuetify/date/adapters/vuetify'
import { date } from './picker.js'

function picker(formats = date.formats) {
  return new date.adapter({ locale: date.locale.eu, formats })
}

test('the labels follow the same first day and column order as the date grid', () => {
  const calendar = picker()
  const labels = ['ig', 'al', 'ar', 'az', 'og', 'or', 'lr']
  assert.deepEqual(calendar.getWeekdays(), ['al', 'ar', 'az', 'og', 'or', 'lr', 'ig'])
  for (const first of [0, 1, 2, 3, 4, 5, 6, '0', '1']) {
    const week = calendar.getWeekdays(first)
    assert.equal(week[0], labels[Number(first)])
    for (const month of [new Date(2026, 11, 24), new Date(2027, 0, 5), new Date(2028, 1, 29)]) {
      const rows = calendar.getWeekArray(month, first)
      assert.ok(rows.length >= 4)
      for (const row of rows) assert.deepEqual(week, row.map(d => labels[d.getDay()]))
    }
  }
})

test('each custom formatter receives a Date, the requested key and locale', () => {
  const calls = []
  const spy = (day, key, locale) => {
    calls.push([day.getDay(), key, locale])
    return String(day.getDay())
  }
  const calendar = picker({ weekdayNarrow: spy, weekdayShort: spy, weekday: spy })
  for (const [width, key] of [['narrow', 'weekdayNarrow'], ['short', 'weekdayShort'], ['long', 'weekday']]) {
    calls.length = 0
    const order = [1, 2, 3, 4, 5, 6, 0]
    assert.deepEqual(calendar.getWeekdays(1, width), order.map(String))
    assert.deepEqual(calls, order.map(day => [day, key, 'eu-ES']))
  }
})

test('switching locale restores native labels and keeps the selected date', () => {
  const calendar = picker()
  const chosen = new Date(2026, 11, 24)
  assert.equal(calendar.format(chosen, 'normalDateWithWeekday'), 'og. abe 24')
  assert.equal(calendar.getWeekdays(1, 'long')[3], 'osteguna')
  calendar.locale = 'en-US'
  const native = new VuetifyDateAdapter({ locale: 'en-US' })
  for (const width of ['narrow', 'short', 'long']) {
    assert.deepEqual(calendar.getWeekdays(undefined, width), native.getWeekdays(undefined, width))
  }
  assert.equal(calendar.format(chosen, 'normalDateWithWeekday'), native.format(chosen, 'normalDateWithWeekday'))
  assert.equal(calendar.toISO(chosen), '2026-12-24')
  const withoutOverride = picker({})
  const standard = new VuetifyDateAdapter({ locale: 'eu-ES' })
  assert.deepEqual(withoutOverride.getWeekdays(), standard.getWeekdays())
})
