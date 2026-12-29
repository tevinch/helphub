# Respect reduced motion in a Cytoscape.js graph

For a grid change, set `animate: false` when the user prefers less motion. For a node move or viewport change, keep the original `.animate()` call and set its duration to zero. That preserves Cytoscape's queue and completion callbacks.

Copy [motion.mjs](motion.mjs) next to your browser module. The example assumes an existing graph `cy` with a node named `a`.

```js
import {graphMotion} from "./motion.mjs";

const preference = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
const motion = graphMotion(preference);

async function rearrange() {
  const layout = cy.layout(motion.layout({
    name: "grid", cols: 2, fit: false, animate: true,
    animationDuration: 350
  }));
  const finished = layout.promiseOn("layoutstop");
  layout.run();
  await finished;

  motion.animate(cy.$id("a"), {position: {x: 230, y: 150}}, {
    duration: 350,
    complete() {
      motion.animate(cy, {pan: {x: 15, y: 20}, zoom: 2}, {duration: 350});
    }
  });
}

await rearrange();
```

Subscribe **before** calling `run()`. Grid can emit `layoutstop` during the call when animation is off. A direct animation with zero duration still finishes through the animation loop, so use its completion callback to sequence work.

## Scope

- Each call reads the current preference. Changing it affects the next call. It doesn't stop motion already running or rewrite queued commands. With no media query, the helper keeps your options. It never enables a layout you left unanimated.
- Pass only nonessential motion through the helper. Other calls on the same graph are unaffected.
- For a custom layout that supports `animate: false`, use the same option. For a solver that publishes each intermediate step, run it without drawing those steps if the extension allows it, then commit the final positions once. An extension that always draws each iteration needs its own change. A duration of zero alone cannot control that.
- This example covers [Grid](https://js.cytoscape.org/#layouts/grid) and direct [core](https://js.cytoscape.org/#cy.animate) and [element](https://js.cytoscape.org/#eles.animate) calls. Handle any stylesheet transitions separately.

## Reproduce the checks

Run from this folder with Node 24.

```sh
npm install --ignore-scripts --no-save playwright@1.65.0 cytoscape@3.35.1
npx playwright install chromium
node verify.cjs
```

Chromium switches from reduced motion to normal and back on one graph. The test checks grid coordinates, both queued node destinations, viewport pan and zoom, and callback order. It also checks that only normal mode passes through intermediate values.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
