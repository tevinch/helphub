# External SVG illustrations that follow Mantine's theme

Keep an illustration in a separate SVG file and let it follow the app's light, dark or system theme. Mantine 9.9.0 already sets the native CSS `color-scheme` through its normal stylesheet:

```tsx
import '@mantine/core/styles.css';
import { MantineProvider } from '@mantine/core';

<MantineProvider defaultColorScheme="auto">
  <img src="/scene.svg" alt="A small house beside a tree" />
</MantineProvider>
```

Put the theme-dependent colors **inside the SVG file**, using a media query:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60">
  <style>
    rect { fill: #e8f4ff; }
    @media (prefers-color-scheme: dark) {
      rect { fill: #14213d; }
    }
  </style>
  <rect width="100" height="60" />
</svg>
```

For an SVG loaded through `img`, that media query follows the embedding element's native `color-scheme`. An explicit app theme can therefore override the system theme. You can keep Mantine's existing `data-mantine-color-scheme` mechanism. No additional observer, theme hook inside the asset, or inline SVG is needed.

Parent-page CSS selectors and custom properties do not directly style the contents of an external SVG. Author the alternate palette in the asset itself. An SVG with only fixed fills will keep those colors.

This example uses Mantine's normal `setColorScheme('light' | 'dark' | 'auto')` controls. Its server renders the same image markup that the client hydrates. `ColorSchemeScript` runs in the head before the stylesheet and image; it uses the same `defaultColorScheme="auto"` as the provider. The fixed-theme demo also passes the same `forceColorScheme` to both. Follow your framework's documented placement for these components. The script needs to run to resolve local storage and system preferences before hydration; this example does not promise that behavior with JavaScript disabled.

Run with Node.js 20 or newer:

```sh
npm ci
npm run build
npm start
```

Open [the example](http://127.0.0.1:4386). Try the Light, Dark and Auto buttons. Fixed-theme pages are available at [light](http://127.0.0.1:4386/?force=light) and [dark](http://127.0.0.1:4386/?force=dark).

The browser check starts its own server on a free local port:

```sh
npx playwright install chromium
npm test
```

To use an installed browser instead, set `BROWSER_EXECUTABLE` to its executable path. Results and image captures are written to `test-results/`.

Validated with Node.js 24.22.3, React 19.3.1, Mantine 9.9.0 and Microsoft Edge through Playwright. Twenty rendered image states cover light/dark system preferences, explicit opposing app themes, repeated changes, a saved preference after reload, Auto responding to a system change, fixed themes and the initial server-rendered page before hydration. The check reads screenshot pixels, checks the image remains external and verifies that editing a note survives theme changes. This is software-operated browser validation; Firefox and Safari have not been tested here.

References: [Mantine color schemes](https://mantine.dev/theming/color-schemes/), [Mantine's native baseline rule](https://github.com/mantinedev/mantine/blob/master/packages/%40mantine/core/src/core/MantineProvider/baseline.css), [embedded SVG theme behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme#embedded_elements). This example addresses [the external SVG question](https://github.com/orgs/mantinedev/discussions/9560).

## Optional coffee

The example is free to use. If it saves you time, a coffee is entirely optional:

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
