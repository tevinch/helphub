# Root-only route slides with React 19.3.1

This React Router example slides between two long routes using the browser's viewport-sized `root` images. The routed page stays outside the transition boundary, so its full height stays out of the named captures.

## The route layout

Give the document element an inline `view-transition-name` of `root` in the HTML shell.

```html
<html lang="en" style="view-transition-name: root">
```

On a link navigation that pushes a new location, mount a fresh, empty `ViewTransition` keyed by that location. Keep the route outlet outside it.

```jsx
<>
  <ViewTransition key={location.key} default="none" />
  <Outlet />
</>
```

The empty boundary starts the native transition when it mounts on an eligible update in React 19.3.1. It has no DOM children to name. React checks the inline property when deciding whether to cancel the root, so set it on the document element. Use this workaround in a shell where you want the document root to participate in its transitions, and recheck it after upgrading React. [React 19.3.1 root handling](https://github.com/facebook/react/blob/v19.3.1/packages/react-dom-bindings/src/client/ReactFiberConfigDOM.js#L1658)

The slide rules in [styles.css](styles.css) animate `::view-transition-old(root)` and `::view-transition-new(root)`. Keep the router's transition updates enabled. The example applies the animation to link pushes and uses React Router's `ScrollRestoration` for saved history positions. Back and Forward restore the route and scroll position without a slide. With reduced motion enabled or the browser API absent, the links navigate immediately. [React Router view transitions](https://reactrouter.com/how-to/view-transitions) · [React on browser history transitions](https://react.dev/reference/react/ViewTransition#building-view-transition-enabled-routers)

## Run the example

Use Node.js 22.22 or later.

```sh
npm ci
npm start
```

Open `http://127.0.0.1:5173` and move between **Field notes** and **Archive**. Scroll after arriving, then use browser Back and Forward to check history restoration. Build the example with `npm run build`.

On Edge 158, browser inspection showed only the `root` group and its old and new image pseudo-elements, each laid out at the viewport size of 900 × 700 CSS pixels across three link navigations. Each routed page was over 24,000 CSS pixels tall. iOS Safari memory usage remains unmeasured. [CSS View Transitions image capture](https://drafts.csswg.org/css-view-transitions-1/#capture-the-image)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
