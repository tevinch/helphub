# Hydrate an independent Solid widget without losing early taps

If a widget ships its own copy of Solid and can be embedded in a frame, serve its SSR output as a small HTML document. Put the widget's hydration script in that document and hydrate only its own root. The host embeds it like this.

```html
<iframe src="widget.html" title="Independent counter"></iframe>
```

The widget still uses a declarative shadow root. The frame gives it a separate window and event queue. Neither bundle needs to inspect the other app's markup or agree on script order.

## Where the boundary goes

1. On the widget server, use `renderToString(() => Counter("widget"), { renderId: "widget-" })`. Put that HTML in `<section id="widget"><template shadowrootmode="open">…</template></section>`.
2. Put the output of `generateHydrationScript()` in the widget document's head, before anyone can tap the button. Put the widget's client module after the markup.
3. Hydrate the open shadow root with the same ID prefix. The host separately hydrates its own content.

```js
import { hydrate } from "@solidjs/web"
import { Counter } from "./counter.jsx"

const root = document.getElementById("widget").shadowRoot
hydrate(() => Counter("widget"), root, { renderId: "widget-" })
```

[build.mjs](build.mjs) makes two client bundles in separate build calls, each with its own runtime, and renders the HTML on Node. See Solid's [hydrate](https://docs.solidjs.com/reference/solid-web/rendering-ssr/hydrate/) and [renderToString](https://docs.solidjs.com/reference/solid-web/rendering-ssr/render-to-string/) references.

## Run the comparison

Use Node 24 and npm in this directory.

```sh
npm install --ignore-scripts
npx playwright install chromium
npm test
node compare.mjs
```

The [frame test](check.mjs) holds both client scripts, taps each server-rendered button, and checks both still show zero. It releases one bundle, waits for its count to become one, clicks again, and repeats for the other bundle. It checks both buttons are the original DOM nodes and that each count reaches two. Then it reverses the script order. No external server is needed.

[compare.mjs](compare.mjs) is an optional observation of the same bundles sharing a single document, a single bootstrap and distinct ID prefixes. It clicks the buttons in the order the modules will load. With Solid and @solidjs/web 2.0.5 in Chromium 159, the first entry kept its button and showed 1. The second replaced its button and showed 0. Reversing the order reversed which button was replaced. The framed version retained both buttons in either order, including with simulated touch.

To see the example, run `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` and open [the counters](http://127.0.0.1:8080/).

## Limits

The host must allow an iframe. It needs a title and space in the layout. A widget that requires direct access to the host's form, CSS or focus order may need a different integration. The example uses static HTML, matching versions and same-origin frames. It doesn't establish support for multiple independently deployed runtimes in one window.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
