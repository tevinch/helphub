import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useCreateBlockNote } from '@blocknote/react'
import { BlockNoteView } from '@blocknote/mantine'
import '@blocknote/mantine/style.css'
import { ConfiguredSideMenu } from './menu.jsx'

function Notes() {
  const [showColors, setShowColors] = useState(false)
  const [editable, setEditable] = useState(true)
  const editor = useCreateBlockNote({
    tables: { headers: true },
    initialContent: [
      { type: 'paragraph', content: 'May orders', props: { textColor: 'red' } },
      { type: 'table', content: {
        type: 'tableContent',
        rows: [{ cells: ['Item', 'Units'] }, { cells: ['Pears', '14'] }]
      } },
      { type: 'paragraph', content: 'Draft' }
    ]
  })

  return <>
    <label>
      <input type="checkbox" checked={showColors} onChange={e => setShowColors(e.target.checked)} />
      Show Colors in the block menu
    </label>
    <label>
      <input type="checkbox" checked={editable} onChange={e => setEditable(e.target.checked)} />
      Allow edits
    </label>
    <p>Hover a block, then click the drag handle on its left.</p>
    <BlockNoteView editor={editor} sideMenu={false} editable={editable}>
      <ConfiguredSideMenu showColors={showColors} />
    </BlockNoteView>
  </>
}

createRoot(document.getElementById('root')).render(<Notes />)
