import { readFileSync } from 'node:fs'

// Scoped to the two input modules shipped by bits-ui 2.24.1.
export function calendarMessages() {
  const seen = new Set()
  return {
    name: 'calendar-messages',
    enforce: 'pre',
    buildStart() { seen.clear() },
    transform(source, id) {
      const path = id.split('?')[0].replaceAll('\\', '/')
      const match = path.match(/\/bits-ui\/dist\/bits\/((?:range-)?calendar)\/\1\.svelte\.js$/)
      if (!match) return
      const manifest = path.slice(0, match.index) + '/bits-ui/package.json'
      if (JSON.parse(readFileSync(manifest, 'utf8')).version !== '2.24.1') {
        this.error('Review the calendar messages for this Bits UI release')
      }
      const range = match[1] === 'range-calendar'
      const value = range ? 'date' : 'next'
      const formatted = name => `this.formatter.selectedDate(${name}, false)`
      const expected = [
        ['"Selected date is now empty."', 'cleared', ''],
        ['`Selected Date: ${' + formatted(value) + '}`', 'selected', formatted(value)]
      ]
      if (range) {
        expected.push([
          '`Selected Dates: ${' + formatted('start') + '} to ${' + formatted('end') + '}`',
          'selectedRange', formatted('start') + ', ' + formatted('end')
        ])
      }
      for (const [original, key, args] of expected) {
        const prefix = 'this.announcer.announce('
        const needle = prefix + original + ','
        const parts = source.split(needle)
        if (parts.length !== 2) this.error(`Review ${match[1]} message ${key} before upgrading`)
        // Preserve the original fallback, live priority and timeout.
        const callback = `calendarCopy[this.opts.locale.current]?.${key}?.(${args})`
        source = parts[0] + prefix + callback + ' ?? ' + original + ',' + parts[1]
      }
      seen.add(match[1])
      return {
        code: 'import { calendarCopy } from "/messages.js"\n' + source,
        map: null
      }
    },
    generateBundle() {
      if (seen.size !== 2) this.error('Expected both Bits UI calendar modules in this build')
    }
  }
}
