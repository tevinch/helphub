# One status message for keyboard and pointer sorting

[Board.tsx](Board.tsx) lets a focused button move a card one step at a time in reading order. The same order works in a grid and a single column. Pointer and touch drags still use dnd kit. All three inputs update one visible live region.

This uses `@dnd-kit/react` and `@dnd-kit/dom` 0.5.4. It replaces the default accessibility plugin for this board. It does not expose the plugin's private announcer or change the older `@dnd-kit/core` 6.3.1 API.

## Try the board

In an empty directory, save [Board.tsx](Board.tsx), [main.tsx](main.tsx) and [index.html](index.html). Then run the following commands and open `index.html`.

```sh
npm init -y
npm install --ignore-scripts --save-exact react@19.3.1 react-dom@19.3.1 @dnd-kit/react@0.5.4 @dnd-kit/dom@0.5.4 esbuild@0.27.3
npx --no-install esbuild main.tsx --bundle --jsx=automatic --outfile=demo.js
```

1. Tab to **Map**. Press Space, Right, then Down. The card moves to position 3. Focus stays on Map and the saved order still starts with Map.
2. Press Enter. The saved order becomes **Notes → Photos → Map → Tickets**. It lives in React state for this session.
3. Pick up Map again, move it left and press Escape. Both the card and its status return to position 3.
4. Drag Notes onto Photos with a pointer. The same status line reports the target and then the drop. Try dragging Map over Tickets and pressing Escape before release.
5. Narrow the window below 480 px and repeat. On a touchscreen, hold the button and drag it onto another card.

## Use it in another list

The [provider](https://dndkit.com/react/components/drag-drop-provider/) accepts the remaining default plugins and a sensor list. Keep one copy of the DOM package in the bundle so the plugin identities match.

```tsx
import { Accessibility, defaultPreset } from '@dnd-kit/dom'
import { PointerSensor } from '@dnd-kit/react'

const plugins = defaultPreset.plugins.filter(plugin => plugin !== Accessibility)
const sensors = [PointerSensor]
```

Pass these arrays to `DragDropProvider`. Keep the status element mounted before the first interaction. Both the button handlers and the provider's `onDragStart`, `onDragOver` and `onDragEnd` write to the same state.

```tsx
const [message, announce] = useState('')
const status = <p role="status" aria-live="polite" aria-atomic="true">{message}</p>
```

Render `{status}` once outside the cards. Replacing the plugin also removes its instructions and handle attributes. This example supplies native buttons, a description linked with `aria-describedby`, pressed state, focus recovery and a disabled mode. Keep those when adapting it. The names here double as unique IDs. Use stable IDs separate from the labels if names can repeat.

The keyboard path edits a temporary order and commits it on drop. It never waits for collision detection. The pointer path uses a stationary drop target around each draggable and commits the destination index on release. Escape cancels either path.

## Checks and limits

In Chromium at 920 px and 390 px, the keyboard, mouse and simulated touch checks compared the status text, card order and saved order. They also checked focus after keyboard moves and cancellation, the disabled state, and a single status node in the browser accessibility tree. No screen reader was used. Test announcement timing with the browser and assistive technology your users rely on, especially when arrows repeat quickly.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
