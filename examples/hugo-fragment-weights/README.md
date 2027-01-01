# Give Hugo page titles more weight than fragment headings

A reader searching for “orchard” should see the dedicated Orchard page before the Orchard section of another page. This demo uses Hugo’s own index and search client, including ordinary links to sections.

## Separate the two fields

In [hugo.toml](hugo.toml), leave `title` out of the field map. With fragments enabled, [Hugo then indexes the section title under headings](https://gohugo.io/configuration/search/#fragments). Give the page title its own parameter. In YAML front matter, a scalar anchor lets you maintain the text in one place per page.

```yaml
---
title: &pageTitle Orchard
params:
  searchTitle: *pageTitle
---
```

```toml
[search]
enable = true
fragments = true
[search.fields]
"params.searchTitle" = 10
headings = 2
description = 2
keywords = 3
content = 1
```

Merge the parameter into your existing `params` map. Include it on **every indexed page whose title should match**, including section pages if applicable. With a generated site you can emit both fields from the same source. Check the effective settings if you merge configuration files. A positive `title` weight there will take precedence for fragment headings.

This trades the built-in title field for a weighted parameter. It changes title-specific scoring and also weights ancestor section names via `headings`. It is useful when you control the front matter. It cannot isolate fragment headings from every other heading or guarantee the order for every query.

## Try it

With Hugo 0.174.0, run `hugo server` here and open the home page. The initial query matches a page title, a heading and a body. Click the second result to jump to the Orchard section. Swap the weights 10 and 2 for the parameter and headings, rebuild and reload. The section comes first.

For the scripted test, use Node 24 and Hugo on your path.

```sh
npm install --no-save --package-lock=false playwright@1.65.0
npx playwright install chromium
node verify.cjs
```

The check builds both configurations into temporary directories and runs the generated search client in Chromium. It checks the three result URLs, follows the fragment link and verifies the first two pages of grouped results with one item per page. No client-side reordering is involved.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
