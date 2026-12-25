# Type Tiptap’s static React node mappings

Tiptap 3.35.3 takes a string-keyed `nodeMapping`. For application-defined nodes, declare the expected names and attributes in a union and check the mapping when you create it.

```tsx
type CustomNodes =
  | { type: 'callout'; attrs: { variant: 'info' | 'warn' } }
  | { type: 'divider' }

const nodeMapping = defineNodeMapping<CustomNodes>()({
  callout: ({ node, children }) => <aside data-variant={node.attrs.variant}>{children}</aside>,
  divider: () => <hr />,
})

const view = renderToReactElement({ content, extensions, options: { nodeMapping } })
```

Copy [typed-mapping.ts](typed-mapping.ts) and define your own union using the names and attribute types from your registered extensions. A misspelled map key or an unknown attribute fails type checking, and a callback still receives a ProseMirror node and the render context. Omit entries to use the ordinary Tiptap rendering for those nodes. See the [static renderer options](https://tiptap.dev/docs/editor/api/utilities/static-renderer#shared-options).

The helper returns the same mapping with a type assertion at the renderer boundary. It assumes each declared attribute type agrees with the extension schema and the document passed in. For saved JSON, the example shows a schema attribute validator and checks the tree using `getSchema(extensions).nodeFromJSON(content).check()`. Run that check at your document boundary if you accept stored or externally supplied JSON.

## Run the example

```sh
npm ci --ignore-scripts
npm test
```

The checks use TypeScript 5.9.3, Tiptap 3.35.3 and React 19.3.1. They compile an untyped control with both typos, verify the typed mapping rejects them, and render the same document through Tiptap and React DOM Server. The custom callout keeps its nested bold text, the divider stays in order, and ordinary paragraphs keep Tiptap’s text direction setting. The schema check also rejects a callout with an unsupported variant.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
