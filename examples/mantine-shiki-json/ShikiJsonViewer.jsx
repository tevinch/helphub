import { useMemo } from 'react'
import { JsonViewer } from '@mantine/code-highlight'
import { jsonPalette } from './palette.mjs'
import './viewer.css'

const parts = {
  key: 'json-key',
  value: 'json-value',
  bracket: 'json-bracket',
  toggle: 'json-toggle',
  row: 'json-row',
}

export function ShikiJsonViewer({ highlighter, theme, style, classNames, ...props }) {
  const palette = useMemo(() => jsonPalette(highlighter, theme), [highlighter, theme])
  return (
    <JsonViewer {...props} data-json-theme={theme} style={[palette, style]}
      classNames={[parts, classNames]} />
  )
}
