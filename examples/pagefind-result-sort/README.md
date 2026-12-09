# Switch the sort order in Pagefind's Component UI

Visitors can use the **Sort results by** menu to switch between relevance, date and title while keeping their search text and selected section. The example uses Pagefind 1.6.0's own index, input, filter, results and summary.

## Run the example

From this directory, build the index and serve the example site.

```sh
npx --yes pagefind@1.6.0 --site site
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:8000/` and search for `woodland`. Choose **Date, newest first** to see Cedar, Alder and Birch. Choose **Section → Notes**, then **Date, oldest first** to see Birch and Alder. Switch back to **Relevance** to include the undated Willow page again. Lake belongs to Notes, but its text does not match the query. Clear the search box to include it in the faceted view.

## Use it on your site

1. Mark the values in your generated pages, for example `<time data-pagefind-sort="date">2026-11-15</time>` and `<h1 data-pagefind-sort="title">Field notes</h1>`. ISO dates with zero-padded months and days sort chronologically as text. Rebuild the index after changing the markup.
2. Copy the labeled `select` and module script from `site/index.html` beside your existing Pagefind components. Set the import path to the UI bundle on your site. Use the same instance name as the input and results if you use a named instance.
3. List the sort keys your site indexes in the select. The menu is site-configured. Generate its options from your template's sort definitions if those keys change. Use an empty value for relevance. If `<pagefind-config>` sets an initial sort, include a matching option such as `date:desc` so the menu reflects it on load.

The 1.6.0 config element reads `sort` when it connects. For a live change, this example writes the same `instance.searchSort` field used by that version's config element, then calls `instance.triggerSearch(instance.searchTerm)`. This runs the current query with the active filters. An empty sort object restores normal ranking. A page that lacks the selected sort key drops out until you switch back to relevance or a key it has.

`searchSort` is a version-specific integration detail. Recheck it when upgrading Pagefind. The native select retains its label, focus and keyboard interaction. [Pagefind sorting](https://pagefind.app/docs/sorts/) · [Custom component API](https://pagefind.app/docs/custom-components/) · [Pagefind 1.6.0 config implementation](https://github.com/Pagefind/pagefind/blob/v1.6.0/pagefind_ui/component/components/pagefind-config.ts)

## Optional coffee

If this saved you time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
