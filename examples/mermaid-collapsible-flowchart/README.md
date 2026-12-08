# Expand and collapse Mermaid flowchart groups

Mermaid can render a flowchart subgraph as a single node. Add one HTML button per group to make the view interactive. Each button changes the group’s display state and asks Mermaid to render the same source graph again.

## Run the example

From this directory, start a local server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local example](http://127.0.0.1:8000/). The site overview starts with three collapsed groups containing 72 nodes in total. Expand **North site**, then **South site**. The cross-site edge moves from one summary node to the original nodes inside the groups. Collapse North again and South stays expanded. Tab to a site button and press Enter or Space to toggle it. The page loads Mermaid 12.4.0 with a pinned integrity hash.

## Use it in your page

Give every subgraph an explicit ID, and write the crossing edges using the actual endpoint IDs. Add a line such as `north@{ view: collapsed }` for each group you want to collapse. Mermaid hides that group's internal edges and routes the edges that cross its boundary to the summary node. Remove the line when you expand it. [Flowchart syntax](https://mermaid.js.org/syntax/flowchart.html#collapsible-subgraphs-v11-17-0)

In [flowchart.js](flowchart.js), the buttons stay outside the SVG and update `aria-expanded` after the current view renders. `mermaid.render()` gets a distinct SVG ID per render. If another button changes the graph during a render, the newest requested view is applied. The buttons work with Mermaid's strict security mode. [Render API](https://mermaid.js.org/config/usage.html#api-usage) · [Security level](https://mermaid.js.org/config/usage.html#securitylevel)

The example sizes each SVG from its `viewBox` so the collapsed overview stays at its natural size. Larger expanded graphs scroll inside the map region. Removing Mermaid’s `max-width` alone leaves its `width="100%"` in effect and can stretch a small overview.

Every render still includes the full original graph text. The collapsed form limits what the layout shows. For source over your host's text or edge limit, generate smaller inputs for an overview and individual group views before calling Mermaid. [Text limit](https://mermaid.js.org/config/schema-docs/config-properties-maxtextsize.html) · [Edge limit](https://mermaid.js.org/config/schema-docs/config-properties-maxedges.html)

## Check the example

The check uses Node.js 20 or newer, `tar`, and Microsoft Edge. Set `BROWSER_CHANNEL=chrome` to use an installed Chrome instead.

```sh
npm install --prefix .check --no-save --package-lock=false playwright@1.65.1
PLAYWRIGHT_MODULE="$PWD/.check/node_modules/playwright" node check.cjs
```

The check verifies the official Mermaid npm archive and serves its bundle to a separate browser session. It checks the rendered node labels and links after clicks, Enter and Space, a burst of changes, and natural SVG dimensions after every view change.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
