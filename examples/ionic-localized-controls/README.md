# Give an Ionic sheet and clear button their own accessible names

When the built-in control has a fixed label, you can supply a button whose visible text and accessible name come from your own messages. This example uses Ionic Core 9.1.2 and ordinary custom elements. It leaves Ionic’s shadow DOM alone.

## Try it

With Node 24, run `npm install --ignore-scripts` and `npm run dev`. Open the sheet. Activate **Resize sheet** twice to move to the full breakpoint and back. Type into **Filter**, then activate **Clear**. The displayed filter empties and focus returns to the input. **Change wording** switches to a second English message set while the sheet stays open. Inspect the buttons in the browser’s accessibility pane.

## Adapt the controls

In [main.js](main.js), set the [sheet](https://ionicframework.com/docs/api/modal) properties before presenting it. With `handle = false`, the application supplies the size button. Read the current breakpoint on each click and call `setCurrentBreakpoint` with the next nonzero size. A swipe can change the current size independently. Zero dismisses this example’s sheet, so it stays out of the cycle.

For [ion-input](https://ionicframework.com/docs/api/input), disable `clearInput` and put a native `type="button"` in the `end` slot. The same function updates the app’s value, field and output on both typing and clearing. Setting `value` programmatically does not produce a user input event. In a framework, update the form control or bound model here too. This example observes changes to the field’s `readonly` and `disabled` attributes. If your framework uses state for these flags, bind the custom button’s visibility to that same state.

When changing locale, supply translated visible text and names together, keeping each visible label in its accessible name. Translate the surrounding field and modal labels too. The size button cycles breakpoints on activation. It is separate from Ionic’s draggable handle and does not recreate that drag target.

## Check

Run `npx playwright install chromium` once if needed, then `npm test`. The scripted Chromium check uses accessible names, moves the sheet with Enter and a click, clears twice, switches wording, checks focus and model state, protects read-only and disabled values and reopens the sheet. This checks browser behavior only. VoiceOver and TalkBack still need device testing in the target language.
## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
