# Show two shortcuts for one Nuxt UI command

A flat list of six keys looks like one long shortcut. In a [UTooltip](https://ui.nuxt.com/docs/components/tooltip), put each group in the `#content` slot with “or” between them. This example uses Ctrl + Shift + S and Ctrl + Shift + X for strikethrough.

## Try it

Use Node 24 and Nuxt UI 4.13.3 with its Vue adapter.

```sh
npm install
npm run dev
```

Hover over **Strikethrough**. Select the word “draft” and press Ctrl + Shift + S. Press Ctrl + Shift + X to remove the line again. The HTML readout shows which part of the sentence changed. The button runs the same command.

## Reuse the tooltip

[App.vue](App.vue) holds both alternatives in one array. For another editor, copy the tooltip and wire its button to your own command. The important part is the grouping:

```vue
<template #content>
  <span>Strikethrough</span>
  <template v-for="(keys, index) in alternatives" :key="keys.join('+')">
    <span v-if="index">or</span>
    <span class="inline-flex gap-1">
      <UKbd v-for="key in keys" :key="key" size="sm">{{ key }}</UKbd>
    </span>
  </template>
</template>
```

The tooltip gets a readable label through `content.ariaLabel`. The button exposes the two alternatives as `aria-keyshortcuts="Control+Shift+S Control+Shift+X"`. Both strings are derived from the array. Neither attribute binds keys.

## Handle the keys

The [UEditor](https://ui.nuxt.com/docs/components/editor) example uses the editor’s `handleKeyDown` hook. It handles exactly Ctrl + Shift plus one of the listed letters. It ignores composition and read-only views, rejects extra modifiers and suppresses repeats for the matched keys. For another modifier set, adapt the predicate too. In a browser that reserves either shortcut, use the button or choose an available combination.

## Check

```sh
npx playwright install chromium
npm test
```

The Chromium check reads both groups and the tooltip label, selects part of the sentence, applies and removes each shortcut, and checks the actual HTML, button, read-only copy and separate input. It tests the Vue adapter. It doesn't require a Nuxt server or a ProseKit installation.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
