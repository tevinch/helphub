# Focus the first invalid field after SvelteKit preflight

A remote form’s `.enhance()` callback runs after its client preflight passes. To move focus when preflight rejects a submission, observe the native submit event and wait for the remote form’s `pending` count to reach zero. A Svelte `$effect` then reads the form’s updated `aria-invalid` attributes.

## Run the example

With Node.js 22.17 or later:

```sh
npm ci
npm run dev
```

Submit with both fields empty. Focus moves to **Title**. Enter at least three title characters and press Enter. Focus moves to **Summary**. Enter at least five summary characters and submit again. The remote handler returns a status message and the form resets. The demo keeps the data only long enough to produce that response.

## Use it in your form

See [the page component](src/routes/%2Bpage.svelte) and [the remote handler](src/routes/draft.remote.js). The capture listener observes submission without cancelling it. It schedules the focus request after the event so Kit can start handling the same submission. The effect waits for `pending` and runs after Svelte has updated the DOM. The successful preflight path clears the focus request as soon as the enhance callback starts, then uses the callback’s `submit()` to send the captured form data.

The explicit delay in the demo belongs to the example validator. In an application, pass your own schema to `.preflight()`. Render your field issues and keep each `aria-describedby` pointed at its own error message. Adjust the selector if your form uses a different kind of focusable control. If the browser blocks submission through native constraint validation, no submit event fires and the browser handles focus.

Verified with SvelteKit 3.4.1, Svelte 5.59.2 and Edge Chromium using the production build. To repeat the checks, run `npm run build` and `npm run preview` in one terminal, then `BROWSER_CHANNEL=msedge npm test` in another. For Playwright Chromium, run `npx playwright install chromium` and omit `BROWSER_CHANNEL`. The check covers mouse and keyboard submission, repeated invalid focus, no request on preflight failure, and one successful remote submit and reset. [SvelteKit remote forms](https://svelte.dev/docs/kit/remote-functions#form) · [Svelte effect timing](https://svelte.dev/docs/svelte/$effect)

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
