# Keep a Radix suggestion list on the same side while typing

A long list opens above a field near the bottom of the window. Type a few letters and the one remaining match fits below. Clear the text and the full list can get stuck in that small space.

Give [Radix Popover](https://www.radix-ui.com/primitives/docs/components/popover) a fixed height to use for placement. Let the visible list inside it grow and shrink. Radix can still flip the panel as you scroll or resize the window.

## Try it

Use Node.js 24. From this directory, run

```sh
npm install --ignore-scripts
npm run dev
```

Open the local URL in a window about 400 px high. Click the field, type `Ky`, then clear it. Type `Lim` and choose Lima. The selection appears under the field and the list expands again. Scroll down to move the field toward the top of the window. The list can move below the field.

Add `?natural` to the URL to compare the same picker without the fixed height. At a 390 × 400 px viewport, the [browser check](./check.mjs) measured these visible heights.

| Layout | Open | Type Ky | Clear |
| --- | --- | --- | --- |
| Natural height | Above, 200 px | Below, 36 px | Below, 76 px |
| Fixed placement height | Above, 200 px | Above, 36 px | Above, 200 px |

## Apply it to your picker

Copy the first rules from [style.css](./style.css) and the nesting from [main.jsx](./main.jsx). Keep the input as the anchor and leave `avoidCollisions` enabled.

- Give `.space` the height you want for a full list. Use the same value for the cap on `.results`. The width follows the anchor.
- Put the background, shadow and scrolling on `.results`. At the top placement, flex-end keeps the short list against the field. At the bottom, flex-start already does that.
- Limit the inner list with `--radix-popover-content-available-height`. Both sides can be smaller than the desired height.
- Let clicks pass through the transparent area. Set `pointer-events: none` on a wrapper **inside the portal** so it includes the positioning element, then restore `auto` on the visible list.

This example uses a non-modal popover that opens above or below its anchor. Placement always considers the full height, even when the first search returns only one match. Choose a height appropriate for your rows. The picker illustrates positioning and selection. Keep your application's keyboard and focus behavior.

## Verify it

```sh
npx playwright install chromium
npm test
```

For Firefox, install it with `npx playwright install firefox` and run `FIREFOX=1 npm test` in a POSIX shell. Vite may warn about `"use client"` directives during this browser-only build.

The checks ran with Radix Popover 1.4.1, React 19.3.1, Vite 8.4.5, Playwright 1.66.0, Chromium 159 and Firefox 162. They cover typing, empty results, pointer and keyboard selection, both placements in a short window, scrolling to the last item, dismissal through the transparent area and reopening. Resizing the viewport exercises the change in available space. A phone's on-screen keyboard was not tested.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
