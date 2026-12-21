import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as Popover from '@radix-ui/react-popover';
import './style.css';

const places = ['Berlin', 'Cambridge', 'Denver', 'Dublin', 'Kyoto', 'Lima', 'Madrid', 'Oslo', 'Paris', 'Utrecht'];
const natural = new URLSearchParams(location.search).has('natural');

function PlacePicker() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState('None');
  const input = useRef(null);
  const list = useRef(null);
  const matches = places.filter(place => place.toLowerCase().includes(query.trim().toLowerCase()));

  function choose(place) {
    setChosen(place);
    setQuery('');
    input.current.focus({ preventScroll: true });
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen} modal={false}>
      <label htmlFor="place">Find a city</label>
      <Popover.Anchor asChild>
        <input
          id="place"
          ref={input}
          value={query}
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? 'choices' : undefined}
          autoComplete="off"
          onClick={() => setOpen(true)}
          onChange={event => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              if (open) {
                list.current.scrollTop = 0;
                list.current.querySelector('button')?.focus({ preventScroll: true });
              } else {
                setOpen(true);
              }
            }
          }}
        />
      </Popover.Anchor>
      <output>Selected city: {chosen}</output>

      <Popover.Portal>
        <div className="choice-portal">
          <Popover.Content
            id="choices"
            aria-label="City suggestions"
            className={natural ? 'natural' : 'space'}
            side="bottom"
            sideOffset={4}
            avoidCollisions
            collisionPadding={8}
            onOpenAutoFocus={event => event.preventDefault()}
            onInteractOutside={event => {
              if (event.target === input.current) event.preventDefault();
            }}
            onEscapeKeyDown={() => input.current.focus({ preventScroll: true })}
          >
            <div className="results" ref={list}>
              {matches.map(place => (
                <button key={place} type="button" onClick={() => choose(place)}>{place}</button>
              ))}
              {matches.length === 0 && <span>No matches</span>}
            </div>
          </Popover.Content>
        </div>
      </Popover.Portal>
    </Popover.Root>
  );
}

createRoot(document.getElementById('root')).render(<PlacePicker />);
