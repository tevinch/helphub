# Footer styles for UI5 toolbars

Use a native `ui5-toolbar` with `design="Transparent"` inside a styled footer. The toolbar handles focus, arrow keys, and the overflow popover. The footer supplies the background and either a top border or the rounded floating shadow using UI5 theme tokens.

```html
<footer class="ui5-footer ui5-footer--floating">
  <ui5-toolbar design="Transparent" accessible-name="Document actions">
    <ui5-toolbar-button text="Save" design="Emphasized"></ui5-toolbar-button>
    <ui5-toolbar-button text="Preview"></ui5-toolbar-button>
  </ui5-toolbar>
</footer>
```

Copy [footer.css](footer.css) into your application and omit `ui5-footer--floating` for the regular footer. Attach your action handlers to the toolbar buttons' `click` events. Each toolbar needs a name that identifies its actions. The app owns footer position and spacing, so adjust the padding and floating inset to fit your layout. The same CSS works with UI5's light and dark themes.

## Run the example

Use Node.js 22.12 or later and run the following from this directory.

```sh
npm ci
npm start
```

Open `http://127.0.0.1:5173`. Switch the theme to see the surfaces change. Tab into **Document actions** and use Left/Right or Home/End to move between buttons. Activate a button with Enter and check the status beneath the two toolbars. In the UI5 2.29.0 demo, Tab can also move through the individual buttons before leaving the toolbar.

Narrow the window until **More review actions** appears, then open it and choose **Export review notes**. Widen the window again to bring the action back into the toolbar.

This demo pins UI5 Web Components 2.29.0 and bundles UI5's font assets for local use. To build the demo, run `npm run build`.

[Toolbar API](https://ui5.github.io/webcomponents/components/Toolbar/) · [Theme styling](https://ui5.github.io/webcomponents/docs/advanced/styles/)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
