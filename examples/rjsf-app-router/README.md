# Serve and hydrate RJSF in the Next.js App Router

The server page loads the schema, UI schema, and initial values from [records.json](app/records.json). It passes that data to the form as props. The UI schema selects the custom widget by its string name, `RecordLabel`.

The [client form](app/record-form.jsx) registers the widget under that name. This module also provides the AJV validator, the `customValidate` callback, and the submission handler. React can render the initial form on the server and hydrate it using the same props. [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [RJSF 6.11.1 widgets](https://rjsf-team.github.io/react-jsonschema-form/docs/version-6.11.1/advanced-customization/custom-widgets-fields/)

The page gives each form its own stable `idPrefix`. That produces `shipping_label` and `returns_label` on both the server and client. Keep initial values stable for the first render. Apply browser-only defaults after hydration if the values depend on browser state.

This example targets stable RJSF 6.11.1 with Next.js 16.4.6 and React 19.3.1. The RJSF v7 beta documents a direct client-reference approach for its newer form exports. [RJSF v7 beta Server Components documentation](https://rjsf-team.github.io/react-jsonschema-form/docs/quickstart/#server-components)

## Run the example

Use Node.js 20.9 or later and run the production build locally.

```sh
npm ci
npm run build
npm start
```

Open `http://127.0.0.1:3000`. The shipping form starts with **Dispatch** and the return form with **Returns**. In the shipping form, submit `ab` to see the schema's minimum-length error. Submit `Reserved` to see the custom validation message. Submit `Dispatch ready` and check the confirmation, then submit the return form with its original value.

The demo displays validated submissions in the browser. An invalid resubmission clears only that form's previous confirmation. Correct the input and submit again to show the new value.

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
