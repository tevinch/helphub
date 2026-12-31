import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { GridLayout, noCompactor } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import './style.css'
import { group } from './group.js'

const initial = [
  { i: 'A', x: 0, y: 0, w: 2, h: 2 },
  { i: 'B', x: 2, y: 0, w: 2, h: 2 },
  { i: 'C', x: 4, y: 0, w: 2, h: 2 },
  { i: 'Pinned', x: 8, y: 0, w: 2, h: 2, static: true },
]
const compactor = { ...noCompactor, preventCollision: true }
const gridConfig = { cols: 12, rowHeight: 60, margin: [0, 0], containerPadding: [0, 0] }

function App() {
  const [items, setItems] = useState(initial)
  const [ids, setIds] = useState([])
  const [message, setMessage] = useState('')
  const [note, setNote] = useState('Draft')
  const selection = group(items, ids)

  function toggle(id) {
    const next = ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]
    try {
      group(items, next)
      setIds(next)
      setMessage('')
    } catch (e) {
      setMessage(e.message)
    }
  }

  function commit(layout, oldItem, current) {
    if (!current) return
    const next = layout.find(item => item.i === current.i)
    if (selection && next.i === selection.box.i) {
      setItems(selection.unpack(next))
    } else {
      const { x, y, w, h } = next
      setItems(items.map(item => item.i === next.i ? { ...item, x, y, w, h } : item))
    }
  }

  function tile(item, box) {
    const style = box ? {
      position: 'absolute',
      left: (item.x - box.x) / box.w * 100 + '%',
      top: (item.y - box.y) / box.h * 100 + '%',
      width: item.w / box.w * 100 + '%',
      height: item.h / box.h * 100 + '%',
    } : {}
    return <article key={item.i} data-item={item.i} style={style}>
      <strong>{item.i}</strong>
      {item.i === 'A' && <input aria-label="Note" value={note}
        onChange={event => setNote(event.target.value)} />}
    </article>
  }

  return <>
    <h1>Arrange tiles</h1>
    <p>Check two or more tiles. Drag either tile or resize from the lower right.</p>
    {initial.map(item => <label key={item.i}>
      <input type="checkbox" disabled={item.static} checked={ids.includes(item.i)}
        onChange={() => toggle(item.i)} />{item.i}
    </label>)}
    <button onClick={() => { setIds([]); setMessage('') }}>Clear selection</button>
    <p role="status">{message}</p>
    <GridLayout width={960} gridConfig={gridConfig} compactor={compactor}
      dragConfig={{ cancel: 'input' }} layout={selection?.layout ?? items}
      onDragStop={commit} onResizeStop={commit}>
      {(selection?.layout ?? items).map(item => item.i === selection?.box.i
        ? <div key={item.i} className="group">
            {selection.members.map(child => tile(child, item))}
          </div>
        : <div key={item.i}>{tile(item)}</div>)}
    </GridLayout>
    <pre>{JSON.stringify(items)}</pre>
  </>
}

createRoot(document.getElementById('app')).render(<App />)
