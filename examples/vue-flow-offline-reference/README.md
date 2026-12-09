# Keep a local copy of the Vue Flow API reference

The [Vue Flow documentation export](https://vueflow.dev/llms-full.txt) contains the full text of the guides, examples and API reference. Open that link and save the page as a text file. It can be searched offline in a text editor.

For a smaller file with just the API reference, run these commands in an empty folder on macOS or Linux.

```sh
curl --fail --location --output vue-flow-full.txt https://vueflow.dev/llms-full.txt
awk '/^## / { api = ($0 == "## API Reference") } api' vue-flow-full.txt > vue-flow-api.md
```

Open `vue-flow-api.md` locally and search for `useVueFlow()` or `getNodesBounds()`. The file includes the prose and examples under those headings. A quick check from the same folder is:

```sh
grep -nE '^## API Reference$|^### (useVueFlow|getNodesBounds)\(\)$' vue-flow-api.md
```

The [short documentation index](https://vueflow.dev/llms.txt) lists page links. The full export above is the one to save for reading offline. Interactive demos and external links still need a connection. Run the two download-and-extract commands again when you want to update your snapshot.

## Optional coffee

If this walkthrough saved you time and you’d like to buy me a coffee, thank you. It’s entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
