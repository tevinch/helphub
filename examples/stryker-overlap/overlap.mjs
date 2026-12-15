import { declareValuePlugin, PluginKind } from '@stryker-mutator/api/plugin'
import { resolve } from 'node:path'
import changes from './changes.json' with { type: 'json' }

const selected = new Map()
for (const [file, lines] of Object.entries(changes)) {
  if (!Array.isArray(lines) || !lines.length ||
      !lines.every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new Error('Expected one-based line numbers for ' + file)
  }
  selected.set(resolve(file), lines)
}

export const strykerPlugins = [
  declareValuePlugin(PluginKind.Ignore, 'overlap', {
    shouldIgnore(path) {
      const file = path.hub?.file?.opts?.filename
      const lines = file && selected.get(resolve(file))
      if (!lines) throw new Error('No matching change set for ' + file)

      // A parent can span an edit even if its first and last lines are unchanged.
      const loc = path.node.loc
      if (!loc) return
      const last = loc.end.line - (loc.end.column === 0 ? 1 : 0)
      if (!lines.some(line => loc.start.line <= line && line <= last)) {
        return 'Outside the selected lines'
      }
    }
  })
]
