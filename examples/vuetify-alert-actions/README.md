# Wrap an optional Vuetify alert action in narrow containers

In Vuetify 4.4.2, `VAlert` puts `#append` in a separate column. A button in that column takes space from the message even when the alert sits in a narrow sidebar. Put the message and action together in `#text` to control how they share the alert's content width.

## Always put a short action below the message

If the button can stay below the message at every width, a paragraph followed by a button in the text slot is enough. Vuetify’s `mt-2` adds space above the button. This version needs no custom CSS.

```vue
<VAlert title="Review pending" type="info" variant="tonal" role="group" aria-label="Review status">
  <template #text>
    <p role="status">{{ message }}</p>
    <VBtn v-if="hasAction" class="mt-2" variant="outlined" @click="openDetails">Details</VBtn>
  </template>
</VAlert>
```

Keep your own message, condition and click handler. This uses the normal flow of the content slot. For a button that moves alongside the text when space allows, or a long label that needs to wrap, use the responsive version below.

## Run the responsive example

Use Node.js 22.12 or later. Run these commands from this directory.

```sh
npm ci
npm run dev
```

Open the local URL shown by Vite. Both alerts start with the same text, style and button. Narrow the window. The content-slot button moves below the message, and the append-slot button remains beside it. Try opening and closing the review details with the keyboard, then turn off **Show the optional action**. The message still fills the content area. Turn on **Always stack the action** to exercise the explicit stacked layout at desktop width.

## Let the button move when space runs out

Keep your alert's `title`, `type` and `variant`. Move the message from `:text` into `#text` and put the optional `VBtn` beside it in the template. Leave your existing click handler or link on the button. This example uses a group for the alert shell and a text-only `status` region for the non-urgent message.

```vue
<VAlert title="Review pending" type="info" variant="tonal" role="group" aria-label="Review status">
  <template #text>
    <div class="alert-content" :class="{ 'alert-content--stacked': stacked }">
      <p class="alert-message" role="status">{{ message }}</p>
      <VBtn v-if="hasAction" class="alert-action" variant="outlined" @click="openDetails">
        <span class="alert-action-label">Show review details</span>
      </VBtn>
    </div>
  </template>
</VAlert>
```

```css
.alert-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
}

.alert-message {
  flex: 1 1 min(100%, 18rem);
  min-inline-size: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

.alert-content--stacked > .alert-message {
  flex-basis: 100%;
}

.alert-action {
  flex: 0 0 auto;
  max-inline-size: 100%;
  min-inline-size: 0;
  block-size: auto;
  min-block-size: 2.25rem;
  padding-block: 0.25rem;
}

.alert-action-label {
  white-space: normal;
  overflow-wrap: anywhere;
}
```

`18rem` is the preferred message width before the button moves down. The wrap point depends on the space inside the alert, the button label and the gap. Set `stacked` when the action should always sit on its own line. The label can wrap inside the button, and the button grows with it. Check your smallest supported content area with its actual padding, icon and close control.

[`AlertExample.vue`](AlertExample.vue) wires the button to the details region. [`App.vue`](App.vue) shows both slot placements, the optional action and the explicit stacked setting. See the [Vuetify alert guide](https://vuetifyjs.com/en/components/alerts/) and the [4.4.2 slot definitions](https://github.com/vuetifyjs/vuetify/blob/v4.4.2/packages/vuetify/src/components/VAlert/VAlert.tsx).

## Checked on Vuetify 4.4.2

Scripted Chromium 159 and Firefox 159 checks covered a 310 px alert inside a desktop window and a separate 390 px viewport. Both browsers gave the message 234 px of space in the 310 px alert when the button wrapped. With `#append`, it had about 39 px. The checks also opened and closed the details with mouse and keyboard, kept focus on the button across a resize, tried forced stacking at desktop width, and removed the optional action. The default label fit on three lines in a 200 px alert, and a longer label fit on two lines at 310 px. Disabling either kind of wrap reproduced the corresponding cramped layout or clipped label.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
