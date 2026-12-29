# Search the current Hugo section

The [partial](layouts/_partials/search.html) uses the current page's `.Section` in every language. The [hook](layouts/_build/search-meta.html) stores each indexed page's resolved `.Section`, `.Kind` and `.Type`. There are no section names to maintain in front matter or in the search code.

## Try the two-language site

With Hugo 0.173.2, run `hugo server` here. Open `/en/blog/` and search for **plum**. Select **More** to see both regular blog pages. Try `/fr/docs/` for the two French-site documentation pages. The sites use English sample text so the same query matches everywhere.

## Use it on your site

1. Set `search.enable = true` in your Hugo configuration. Keep existing filters and fragment settings.
2. Copy the [hook](layouts/_build/search-meta.html). If you already have one, add the `scope` and `label` entries to its returned dictionary, keeping your other keys. Check section-specific hooks too.
3. Copy [section.js](static/section.js) into `static/` and the [partial](layouts/_partials/search.html) into `layouts/_partials/`. Call `{{ partial "search.html" . }}` in section and page layouts with the page as context. This uses the top-level section. A home page has an empty section.
4. Adjust the display size in `showMore`. This example shows one link per click. If you have your own UI, call the exported function with a client from [site.SearchClient](https://gohugo.io/methods/site/searchclient/).

```js
const pages = await matchingPages(client, "plum", {
  section: "blog",
  type: "memo",                 // Optional. Omit for all page types.
  filters: {tags: ["orchard"]}  // Optional. Requires a tags facet.
});
```

The search client applies native filters and groups fragments by page. The function examines every matching group in rank order before the UI counts or paginates them. Filtering just the first 20 would miss later matches. Here `type: "memo"` finds Notes and `type: "blog"` finds Start through its derived type.

This suits modest indexes. It reads every matching group for each submitted search. The [hook](https://gohugo.io/build-hooks/search-meta/) adds metadata only. Native facet counts still describe the broader result set, and the full public index remains accessible.

## Verify

Run here with Hugo on PATH and Node 24.

```sh
npm install --ignore-scripts --no-save playwright@1.65.0
npx playwright install chromium
node verify.cjs
```

The check builds to a temporary directory and loads the generated index and client in Chromium. It requests one group at a time to test pagination and checks both languages, both sections, explicit and derived types, tag filters, repeated searches and navigation to the matched page.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
