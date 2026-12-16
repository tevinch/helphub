import { codeBlockOptions } from '@blocknote/code-block'
import { SyntaxHighlightingExtension } from '@blocknote/core/extensions'
import { createHighlighter } from 'shiki'

export const options = {
  ...codeBlockOptions,
  supportedLanguages: {
    ...codeBlockOptions.supportedLanguages,
    diff: { name: 'Diff / Patch', aliases: ['diff', 'patch'] },
  },
}

export const highlighting = SyntaxHighlightingExtension({
  createHighlighter: () => createHighlighter({
    themes: ['github-dark', 'github-light'],
    langs: ['diff', 'shellscript'],
  }),
})

const ids = new Map()
for (const [id, language] of Object.entries(options.supportedLanguages)) {
  for (const key of [id, ...(language.aliases ?? [])]) ids.set(key.toLowerCase(), id)
}

export function resolveLanguage(value) {
  return typeof value === 'string' ? ids.get(value.trim().toLowerCase()) ?? 'text' : 'text'
}
