import { list } from 'postcss'

export const katexWoff2 = {
  postcssPlugin: 'katex-woff2',
  Once(root) {
    root.walkAtRules('font-face', face => {
      // An imported rule retains its original source file after postcss-import.
      const path = face.source?.input.file?.replaceAll('\\', '/') ?? ''
      if (!path.endsWith('/katex/dist/katex.min.css')) return
      face.walkDecls('src', decl => {
        const sources = list.comma(decl.value)
        const woff2 = sources.filter(s => /format\(["']?woff2["']?\)/i.test(s))
        if (woff2.length) decl.value = woff2.join(', ')
      })
    })
  }
}
