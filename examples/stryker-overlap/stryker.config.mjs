import { statSync } from 'node:fs'
import changes from './changes.json' with { type: 'json' }

// Stryker interprets mutate entries as patterns. Only feed it simple file paths.
const files = Object.keys(changes)
if (!files.length) throw new Error('No changed files')
for (const file of files) {
  if (!/^(?:[\w.-]+\/)*[\w.-]+\.[jt]sx?$/.test(file) ||
      file.split('/').some(part => part === '.' || part === '..') ||
      !statSync(file).isFile()) {
    throw new Error('Expected an existing project-relative source file: ' + file)
  }
}

export default {
  testRunner: 'command',
  commandRunner: { command: 'node check.mjs' },
  coverageAnalysis: 'off',
  concurrency: 1,
  mutate: files,
  plugins: ['@stryker-mutator/*', './overlap.mjs'],
  ignorers: ['overlap'],
  reporters: ['clear-text', 'json'],
}
