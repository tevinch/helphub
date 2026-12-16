# Search an offline Hugo manual

Open a page directly from a folder, search for a term and follow the result to the matching section in another file. The same folder works on an HTTP server. Hugo still builds the index and runs the query through its own [search client](https://gohugo.io/methods/site/searchclient/).

**Build requirements.** This recipe needs a post-build step and ships a second copy of the index. It won't fit a theme that has to work with a plain `hugo` build. For the client alone, [Hugo can already produce a classic script](https://github.com/gohugoio/hugo/issues/15721#issuecomment-7761817941) with `js.Build`, `format = "iife"` and `site.SearchClient` in `importContext`. The separate issue for offline use is how to load the JSON chunks from disk.

## Try the two-page example

Use Hugo 0.172.3, Node 24 and npm. Run these commands here in a clean copy.

```sh
npm install --ignore-scripts
npm run build
```

Open `public/guide/start/index.html` directly. Search for **sandpaper**, then follow the **Polish** result. You should land on `guide/end/index.html#polish`. Search again for **footplate** to go back to **Assemble**. You can move the whole `public` directory.

To repeat the browser check, run `npx playwright install chromium` and `npm test`. The check also looks for lazy loading, repeated queries and an empty result list. To try HTTP, serve `public` with `python3 -m http.server 8080 --bind 127.0.0.1 --directory public` and run `TEST_URL=http://127.0.0.1:8080/ npm test` in another shell.

## How it fits together

- [The template](layouts/all.html) evaluates `.RelPermalink` on `site.SearchClient` to make Hugo publish the original module. It references a deferred classic script. The [sample configuration](hugo.toml) enables relative URLs so the browser can find that script from a nested page.
- [The build step](prepare.mjs) bundles the entry point and the generated client into an IIFE with esbuild. It also writes each JSON file alongside the original as a classic script. Each script puts the parsed data on its own `document.currentScript` element, so simultaneous loads have separate destinations.
- [The entry point](lookup.js) supplies `createSearch({ fetchJSON })`. When Hugo asks for `meta.json`, the loader requests `meta.json.js`. Chunk and record files use the same rule. The client sees the original data and filenames. The loader gets the directory from the bundle URL once, while the script is executing.
- Result links use the home path recorded at build time. In this example `/manual/guide/end/` becomes `guide/end/index.html` relative to the archive root. The heading anchor is added last.

## Using it in a theme

Copy the script, form and result elements into the layout, or keep your own UI and reuse the loader and link builder. Run the preparation step after each production build. Start with an empty output directory so old index files don't ship with a new build. Keep unrelated files out of `_search`. Publish the bundle and wrappers together.

This sample assumes one language, the default `_search` folder, ordinary HTML pages and no conflicting base element. Its small `chunkSize` forces chunk requests in a tiny demo. Use the [default chunk size](https://gohugo.io/configuration/search/) for a normal site. Keeping both copies increases the archive size. The search API is experimental, so check the published paths and rerun the test when upgrading.

Checked with Chromium 159 on disk and over HTTP, including a site base path of `/manual/`. A separate local build with 1,050 extra pages also loaded a record bucket and navigated to the same heading. This is a standalone build example. It hasn't been tested inside a specific third-party theme.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
