import { katexWoff2 } from './woff2.mjs'

export default ({ mode }) => ({
  css: { postcss: { plugins: mode === 'baseline' ? [] : [katexWoff2] } },
  build: { assetsInlineLimit: 0 }
})
