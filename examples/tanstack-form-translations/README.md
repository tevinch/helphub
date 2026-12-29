# Route translation errors to one TanStack Form field

When the editor owns an entire object, set the default when creating the field. By the time its render function chooses an editor, the field already exists. A small wrapper keeps the decision local.

```jsx
<TranslationField form={form} name="description" />
<TranslationField form={form} name="title" errorBoundary={false} />
```

`TranslationField.jsx` defaults `errorBoundary` to `true`. The first editor registers only `description`. Zod issues with paths such as `['description', 'de']` reach its `field.errors`. The summary uses the count, and the popover matches the last path segment to each language. When editing one translation, spread the current object to preserve the others.

The second editor uses the explicit override and registers its child fields, so they can display their own issues. With the boundary off and no child fields to display the messages, a failed save could be hard to explain. The caption uses the same hook without the wrapper to show the normal routing.

Copy the wrapper into your app, adjust the language names and validation rules, and use your registered editor. The example registers `MultilingualTextarea` with `getFormHookHelpers` in `main.jsx`. No mount-time registration or shared field default is needed.

## Try it

This targets **@tanstack/react-form 2.0.0-alpha.4**, an opt-in preview. The stable 1.x API differs. The example uses Zod 4.6.7 and React 19.3.1.

With Node 24 in this folder, run

```sh
npm install --ignore-scripts
npx playwright install chromium
npm test
npm run dev
```

Press **Save**. The description has two errors, title has a German error and caption has a French error. Open **Edit description**, enter `Hallo`, and close it. The summary now has one error. Reopen it, enter `Bonjour` in French and close it. Enter `Mond` for the German title and `Maison` for the French caption. Save again to see the submitted object. The Chromium test checks these steps and verifies the untouched translations.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
