# Keep a search input separate from signer validation

A Nuxt UI form can validate an array of selected signer IDs while keeping its search box available and visually neutral. Put the search input and the named form field next to each other inside the same `UPageCard`. Only the checkbox group belongs inside `UFormField name="signers"`.

```vue
<UForm v-slot="{ errors }" :state="state" :validate="validate" @submit="submit">
  <UPageCard :ui="{ root: errors.some(e => e.name === 'signers') ? 'ring-error' : '' }">
    <UInput v-model="search" type="search" aria-label="Search signers" />
    <UFormField name="signers">
      <UCheckboxGroup v-model="state.signers" legend="Select signers" :items="visibleSigners" />
    </UFormField>
  </UPageCard>
</UForm>
```

`UFormField` supplies its error state to nested controls. The search box can still live in the card and use its own local query. Keep `state.signers` as the full selection and filter only `visibleSigners` so selected IDs survive a search that hides them. Read the form's scoped `errors` to highlight the card. The field handles its error text and associates it with the checkbox group. [Form](https://ui.nuxt.com/docs/components/form) · [FormField](https://ui.nuxt.com/docs/components/form-field) · [CheckboxGroup](https://ui.nuxt.com/docs/components/checkbox-group)

## Run with Vue and Vite

The example uses Nuxt UI 4.13.1. Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Submit with no signers to display the selection error. Search for Ada, select her, then search for Grace and select her. Submitting now shows both IDs.

For the browser check, run `npx playwright install chromium` and `npm test`. The check starts the local form, exercises empty submission, filters and submits selections, and repeats after clearing. It verifies the error association on the selector and checks that the search's accessible state and rendered ring stay unchanged.

## Optional coffee

If this example saved you some time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
