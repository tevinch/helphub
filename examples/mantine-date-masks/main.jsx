import '@mantine/core/styles.css'
import { MantineProvider, Button, Stack } from '@mantine/core'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { NumericDate } from './NumericDate.jsx'
import { formats } from './dates.mjs'

function Example() {
  const [revision, setRevision] = useState(0)
  const [saved, setSaved] = useState(null)
  const [last, setLast] = useState('')
  return (
    <form key={revision} onSubmit={(event) => {
      event.preventDefault()
      setSaved(Object.fromEntries(new FormData(event.currentTarget)))
    }}>
      <Stack>
        <h1>Numeric dates</h1>
        {formats.map((format) => (
          <NumericDate key={format} label={format} name={format} valueFormat={format}
            defaultDigits={format === 'YYYY' ? '2026' : ''}
            onChange={(value) => setLast(`${format} → ${value ?? 'null'}`)} />
        ))}
        <NumericDate name="reference" label="Reference year" valueFormat="YYYY"
          defaultDigits="2024" readOnly />
        <NumericDate name="excluded" label="Disabled year" valueFormat="YYYY"
          defaultDigits="2001" disabled />
        <output>{last}</output>
        <Button type="submit">Save</Button>
        <Button type="button" variant="outline" onClick={() => {
          setRevision(revision + 1)
          setSaved(null)
          setLast('')
        }}>Reset</Button>
        <pre>{saved && JSON.stringify(saved, null, 2)}</pre>
      </Stack>
    </form>
  )
}
createRoot(document.getElementById('root')).render(<MantineProvider><Example /></MantineProvider>)
