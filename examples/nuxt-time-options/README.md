# Type or pick a time in Nuxt UI

Keep the [UInputTime](https://ui.nuxt.com/docs/components/input-time) field for exact minutes. The adjacent [UPopover](https://ui.nuxt.com/docs/components/popover) shows a scrollable list of quarter hours. Both edit the same value, so 09:07 stays 09:07 until the user chooses a different time.

## Add the picker

Copy [TimeOptions.vue](./TimeOptions.vue) into an app with Nuxt UI 4, `@internationalized/date` and `UApp`. This usage assumes the file is next to the calling component.

```vue
<script setup>
import { shallowRef } from 'vue'
import { Time } from '@internationalized/date'
import TimeOptions from './TimeOptions.vue'

const pickup = shallowRef(new Time(9, 7))
const hours = shallowRef({ start: new Time(10), end: new Time(17) })
const first = new Time(8, 10)
const last = new Time(18)
</script>

<template>
  <TimeOptions v-model="pickup" label="Pickup" :hour-cycle="12"
    :min-value="first" :max-value="last" />
  <TimeOptions v-model="hours" label="Opening hours" range :hour-cycle="24"
    :min-value="first" :max-value="last" />
</template>
```

The list starts at midnight and drops times outside the inclusive bounds. With this window, the first suggestion is 08:15. You can still type 08:10. Set `locale` to match your app. The formatter uses a fixed UTC date only for labels, so the model stays a wall-clock `Time`.

For a same-day range, each button updates just one endpoint. An end before the start and a start after the end are disabled. Move the end first if you want to shift the entire window later. Empty endpoints can be set separately. Equal endpoints are allowed. The demo uses minute precision and doesn't handle overnight intervals.

Pass `readonly` or `disabled` to the component to lock both entry paths. A pick updates the shared model directly, so validate that model at submission as in [App.vue](./App.vue). Code listening only to the input's native change event will miss picks.

## Run the Vue demo

Use Node 24 and run `npm install`, then `npm run dev`. Save shows the last submitted pickup, start and end. Clear empties all three fields.

Run `npx playwright install chromium` and `npm test` to exercise the production build. The test types exact minutes, picks from both clock formats, checks the bounds, rejects an out-of-window entry, tests locking, clears the fields and saves a new range. This example uses Nuxt UI 4.13.3 through its Vite integration.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
