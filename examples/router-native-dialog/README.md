# Close a dialog natively and save through React Router

If a nested editor needs **Cancel** to close its parent dialog, let the browser process that submission. **Save** can still run your route action. The editor doesn't need a dialog ref, ID or close callback.

## The small change

On a React Router `<Form method="post">`, set [`reloadDocument`](https://reactrouter.com/api/components/Form#reloaddocument) to opt out of the built-in submit handler. With that option set, your own handler can leave a dialog submission alone and selectively send a POST through [`useSubmit`](https://reactrouter.com/api/hooks/useSubmit).

```jsx
function Editor() {
  const submit = useSubmit()
  return (
    <Form method="post" reloadDocument onSubmit={event => {
      if (event.defaultPrevented) return
      const button = event.nativeEvent.submitter
      const method = button?.getAttribute("formmethod") ?? event.currentTarget.method
      if (method.toLowerCase() === "dialog") return
      event.preventDefault()
      void submit(button ?? event.currentTarget)
    }}>
      <label>Name <input name="username" required /></label>
      <button type="submit" name="intent" value="save">Save</button>
      <button type="submit" formMethod="dialog" formNoValidate value="cancel">Cancel</button>
    </Form>
  )
}
```

- Save is first so pressing Enter in the text field picks Save as the default submit button. Pass the actual submitter so the action receives `intent=save`.
- Cancel bypasses the required field. The browser closes the dialog with `returnValue === "cancel"`. A plain return from a regular Router Form's `onSubmit` would still let its built-in handler run.
- For a fetcher, use `<fetcher.Form reloadDocument method="post">` and `fetcher.submit`.
- For a **form-level** dialog default, use lowercase `<form method="dialog" action={useFormAction()}>` with the same handler and put `formMethod="post"` on Save. Call the hook unconditionally, as in [main.tsx](main.tsx). Router 8.5.4 normalizes methods other than GET to POST on the rendered form, even with `reloadDocument`.

This covers ordinary in-app GET/POST targets and dialog buttons. If you use options like `replace` or `preventScrollReset`, forward them to the submit function yourself. A native POST before hydration requires a server endpoint. The demo uses a browser data router and displays the submitted fields in memory.

## Run the example

With Node 24 and npm, run the following in this directory.

```sh
npm install --ignore-scripts
npx playwright install chromium firefox
npm test
```

To try the built page, serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1` and open [the demo](http://127.0.0.1:8080/). The three buttons switch between a route action, a fetcher and a native form-level dialog default. In the third variant, **Back** inherits the form's method and closes with `back`.

The browser check uses the same compiled page under `/demo/`. It records each submission's default-prevention flag, checks the returned dialog value, tries an invalid Save, sends two valid saves by click and Enter, and checks the action's request path, method, field values and call count. It rejects any document reload.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
