import '@mantine/core/styles.css'
import '@mantine/code-highlight/styles.css'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core'
import { CodeHighlightAdapterProvider, CodeHighlight, createShikiAdapter } from '@mantine/code-highlight'
import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import json from 'shiki/langs/json.mjs'
import latte from 'shiki/themes/catppuccin-latte.mjs'
import mocha from 'shiki/themes/catppuccin-mocha.mjs'
import { ShikiJsonViewer } from './ShikiJsonViewer.jsx'

const highlighter = await createHighlighterCore({
  langs: [json],
  themes: [latte, mocha],
  engine: createJavaScriptRegexEngine(),
})
const adapter = createShikiAdapter(async () => highlighter)
const initial = { label: 'river', count: 42, ready: true, extra: null, details: { unit: 'km' } }

function Example() {
  const [theme, setTheme] = useState(latte.name)
  const [draft, setDraft] = useState(JSON.stringify(initial, null, 2))
  const [data, setData] = useState(initial)
  const [invalid, setInvalid] = useState(false)
  const { bg, type } = highlighter.getTheme(theme)
  function edit(text) {
    setDraft(text)
    try {
      setData(JSON.parse(text))
      setInvalid(false)
    } catch {
      setInvalid(true)
    }
  }

  return (
    <MantineProvider forceColorScheme={type}>
      <CodeHighlightAdapterProvider adapter={adapter}>
        <h1>JSON preview</h1>
        <label>Theme <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          <option value={latte.name}>Catppuccin Latte</option>
          <option value={mocha.name}>Catppuccin Mocha</option>
        </select></label>
        <h2>Source</h2>
        <textarea aria-label="JSON" rows={6} style={{ width: '100%' }}
          value={draft} onChange={(e) => edit(e.target.value)} />
        <CodeHighlight language="json" code={draft} codeColorScheme={theme}
          background={bg} withCopyButton={false} />
        <h2>Interactive preview</h2>
        {invalid && <p role="alert">Invalid JSON. Showing the last valid preview.</p>}
        <ShikiJsonViewer highlighter={highlighter} theme={theme} value={data} withChevrons
          classNames={{ content: 'preview-tree' }} />
      </CodeHighlightAdapterProvider>
    </MantineProvider>
  )
}
createRoot(document.getElementById('root')).render(<Example />)
