import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { DragDropProvider, PointerSensor, useDraggable, useDroppable } from '@dnd-kit/react'
import { Accessibility, defaultPreset } from '@dnd-kit/dom'

const plugins = defaultPreset.plugins.filter(plugin => plugin !== Accessibility)
const sensors = [PointerSensor]

function move(items: string[], id: string, to: number) {
  const next = items.filter(item => item !== id)
  next.splice(to, 0, id)
  return next
}

type CardProps = {
  id: string
  index: number
  instructions: string
  picked: boolean
  disabled: boolean
  toggle: () => void
  cancel: () => void
  keyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}

function Card({ id, index, picked, instructions, disabled, toggle, cancel, keyDown }: CardProps) {
  const drag = useDraggable({ id, disabled })
  const slot = useDroppable({ id, disabled })
  const button = useRef<HTMLButtonElement>(null)

  // Moving a focused DOM node can cause the browser to drop focus.
  useLayoutEffect(() => {
    if (picked) button.current?.focus()
  }, [index, picked])

  return (
    <li ref={slot.ref} data-target={slot.isDropTarget}>
      <div ref={drag.ref}>
        <button
          ref={node => {
            button.current = node
            drag.handleRef(node)
          }}
          disabled={disabled}
          aria-describedby={instructions}
          aria-pressed={picked || drag.isDragging}
          onBlur={event => {
            if (picked && event.relatedTarget) cancel()
          }}
          onClick={toggle}
          onKeyDown={keyDown}
        >
          {id}
        </button>
      </div>
    </li>
  )
}

export default function Board({ disabled = false }: { disabled?: boolean }) {
  const hint = useId()
  const [saved, setSaved] = useState(['Map', 'Notes', 'Photos', 'Tickets'])
  const [draft, setDraft] = useState<{ id: string; order: string[] } | null>(null)
  const [message, announce] = useState('')
  const [pointer, setPointer] = useState<string | null>(null)
  const shown = disabled ? saved : draft?.order ?? saved
  const restore = useRef<HTMLButtonElement | null>(null)
  useLayoutEffect(() => {
    if (!draft && restore.current) {
      restore.current.focus()
      restore.current = null
    }
  }, [draft])

  useLayoutEffect(() => {
    if (disabled) {
      setDraft(null)
      setPointer(null)
      announce('')
    }
  }, [disabled])
  const position = (index: number) => `position ${index + 1} of ${saved.length}`

  function toggle(id: string) {
    if (disabled || pointer || (draft && draft.id !== id)) return
    if (!draft) {
      setDraft({ id, order: saved })
      announce(`Picked up ${id}, ${position(saved.indexOf(id))}.`)
      return
    }
    setSaved(draft.order)
    setDraft(null)
    announce(`Dropped ${id}, ${position(draft.order.indexOf(id))}.`)
  }

  function cancel() {
    if (!draft) return
    setDraft(null)
    announce(`Canceled. ${draft.id} is back at ${position(saved.indexOf(draft.id))}.`)
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    if (event.repeat && event.key === 'Enter') event.preventDefault()
    if (draft?.id !== id || disabled) return
    const key = event.key
    if (key === 'Escape' || key === 'Tab') {
      if (key === 'Escape') {
        event.preventDefault()
        restore.current = event.currentTarget
      }
      cancel()
      return
    }
    const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1
      : key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const to = draft.order.indexOf(id) + step
    if (to < 0 || to >= saved.length) return
    setDraft({ id, order: move(draft.order, id, to) })
    announce(`Moved ${id} to ${position(to)}.`)
  }

  return (
    <section>
      <p id={hint}>
        Press Space or Enter to pick up or drop a card. Right or Down moves one
        place forward in reading order. Left or Up moves back. Escape cancels.
      </p>
      <DragDropProvider
        plugins={plugins}
        sensors={sensors}
        onBeforeDragStart={event => {
          if (disabled || draft) event.preventDefault()
        }}
        onDragStart={({ operation: { source } }) => {
          if (!source) return
          const id = String(source.id)
          setPointer(id)
          announce(`Picked up ${id}, ${position(saved.indexOf(id))}.`)
        }}
        onDragOver={({ operation: { source, target } }) => {
          if (!source) return
          if (!target) {
            announce(`${source.id} is outside the list.`)
          } else if (target.id === source.id) {
            announce(`Picked up ${source.id}, ${position(saved.indexOf(String(source.id)))}.`)
          } else {
            announce(`${source.id} over ${target.id}, ${position(saved.indexOf(String(target.id)))}.`)
          }
        }}
        onDragEnd={({ canceled, operation: { source, target } }) => {
          setPointer(null)
          if (!source) return
          const id = String(source.id)
          const to = target ? saved.indexOf(String(target.id)) : -1
          if (disabled || canceled || to === -1) {
            announce(`Canceled. ${id} is back at ${position(saved.indexOf(id))}.`)
            return
          }
          setSaved(move(saved, id, to))
          announce(`Dropped ${id}, ${position(to)}.`)
        }}
      >
        <ol>
          {shown.map((id, index) => (
            <Card key={id} id={id} index={index} instructions={hint}
              disabled={disabled} picked={!disabled && draft?.id === id} cancel={cancel}
              toggle={() => toggle(id)} keyDown={event => keyDown(event, id)} />
          ))}
        </ol>
      </DragDropProvider>
      <p role="status" aria-live="polite" aria-atomic="true">{message}</p>
      <p>Saved order: {saved.join(' → ')}</p>
    </section>
  )
}
