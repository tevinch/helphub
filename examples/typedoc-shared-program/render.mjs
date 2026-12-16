import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { Application } from 'typedoc'

// Targets have distinct source files and fresh, dedicated output folders.
// Run from the workspace root with one shared TS config.
export async function render(targets, options) {
  if (!targets.length) throw new Error('No documentation targets')
  const inputs = targets.map(t => resolve(t.entry))
  const outputs = targets.map(t => resolve(t.out))
  if (new Set(inputs).size !== inputs.length || new Set(outputs).size !== outputs.length) {
    throw new Error('Duplicate entry or output')
  }
  const app = await Application.bootstrapWithPlugins({
    ...options,
    entryPointStrategy: 'resolve',
    entryPoints: inputs,
  })
  const check = () => {
    if (app.logger.hasErrors()) throw new Error('TypeDoc reported an error')
  }
  check()
  // Calling the converter directly skips the compiler diagnostics in app.convert().
  if (!app.options.getValue('skipErrorChecking') || app.options.getValue('emit') !== 'docs') {
    throw new Error('Run type checking separately and select docs-only output')
  }
  const entries = app.getEntryPoints()
  check()
  if (!entries || entries.length !== inputs.length || new Set(entries.map(e => e.program)).size !== 1) {
    throw new Error('Expected all entries to resolve in one TypeScript program')
  }
  const byFile = new Map(entries.map(e => [resolve(e.sourceFile.fileName), e]))
  const ordered = inputs.map(file => {
    const entry = byFile.get(file)
    if (!entry) throw new Error('Unresolved file: ' + file)
    return entry
  })

  for (const [index, entry] of ordered.entries()) {
    const out = outputs[index]
    await mkdir(dirname(out), { recursive: true })
    await mkdir(out) // Refuse to overwrite an existing API directory.
    app.options.setValue('entryPoints', [inputs[index]])
    app.options.setValue('out', out)
    const specs = app.outputs.getOutputSpecs()
    if (specs.length !== 1 || specs[0].name !== 'markdown' || resolve(specs[0].path) !== out) {
      throw new Error('Expected just the Markdown plugin at the designated output')
    }
    await app.initializeRepositories([entry])
    const project = app.converter.convert([entry])
    app.validate(project)
    check()
    await app.generateOutputs(project)
    check()
  }
  return { count: ordered.length, programs: new Set(ordered.map(e => e.program)).size }
}
