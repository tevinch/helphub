# Localize Bits UI calendar selection messages

The calendar already knows whether a press starts a range, finishes it in reverse, clears the selection, or does nothing. Keep that decision in Bits UI. Supply your wording before its announcer inserts the message into the live region.

## Use it in a Vite client build

1. Pin `bits-ui` to `2.24.1`. Copy [calendar-messages.js](calendar-messages.js) and [messages.js](messages.js) to the Vite root. Register `calendarMessages()` before `svelte()` and exclude `bits-ui` from dependency prebundling as in [vite.config.js](vite.config.js).
2. Add an entry in [messages.js](messages.js) for the exact `locale` of the calendar. For example, for `locale="nl"` use the key `nl`. Provide translated functions for `selected(day)`, `selectedRange(start, end)` and `cleared()`. Bits UI has already formatted the dates. Return plain text. Set the document language appropriately as the shared announcer lives under the body.
3. Build and test. The change applies to both calendar types using that locale. A missing key keeps the built-in English wording. The example uses British and US English so you can compare full and partial overrides on the same page.

This is a version-specific Vite workaround. It checks five message expressions in two input modules before Svelte compiles them, and leaves the original priority, timeout and announcer intact. It does not write into installed packages. The build stops if a module is missing, the version differs, or an expression no longer matches. Remove the plugin and review the next release before upgrading. This setup assumes a plain Vite client build that loads both modules, with one copy of Bits UI. It does not cover SSR, library bundles, other date inputs or multiple selection.

## Run the example

With Node 24, from this directory run

```sh
npm install
npx playwright install chromium
npm run build
npm run check
npx vite preview
```

Choose 14 November and then 11 November in the range calendar. The value should show 11–14 November in chronological order. Picking the end again clears both dates. Toggle the US checkbox and try selecting and clearing a single date to see the fallback for a missing key.

The [browser check](check.mjs) compares each bound value and all additions to live regions after a keyboard selection, pointer selections in both directions, clears and a locale switch. A disabled date must make no change. These checks cover the text inserted into the DOM. Confirm spoken output with the assistive technology and language settings you support.

See the Bits UI [Calendar](https://www.bits-ui.com/docs/components/calendar) and [RangeCalendar](https://www.bits-ui.com/docs/components/range-calendar) APIs.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
