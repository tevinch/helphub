# Choose a Blowfish color scheme per page

Use `colorScheme = "fire"` on one article and `colorScheme = "forest"` on another while keeping the rest of your Hugo site on its usual palette.

## Add the partial once

Copy [extend-head-uncached.html](extend-head-uncached.html) to `layouts/partials/extend-head-uncached.html` **in your site**. If you already use that file, append the snippet to it. Leave the theme files and your site-wide `colorScheme` alone.

[Blowfish 3.12.0](https://github.com/nunocoracao/blowfish/blob/v3.12.0/layouts/partials/head.html#L121-L139) builds the main stylesheet using the site setting. Its [uncached head extension](https://blowfish.page/docs/partials/#uncached-head-extension) runs later with the current page, so it can load another palette for just that page.

## Try two articles

In the TOML front matter of one article, add the `colorScheme` line alongside `title`. For example, `content/first.md` can contain

```markdown
+++
title = "First article"
colorScheme = "fire"
+++

Follow [a link](https://example.org/).
```

In `content/second.md`, use a different title and `colorScheme = "forest"`. Leave a third article unchanged. For YAML front matter the equivalent line is `colorScheme: forest`.

Run `hugo server` and open all three articles. With the default Blowfish palette the links should be orange, green and blue respectively. Switch to dark mode and check all three again. The palette changes independently of the light and dark setting.

## Check a production build

Run `hugo --minify`. The first article's HTML should link to a fingerprinted `css/schemes/fire.min.…css` after the main bundle. The second should link to Forest, and the third should have no extra palette link. Change just the first article to Forest and rebuild to check that the two pages now match.

Names are lowercased and limited to ASCII letters, digits and hyphens. A missing file, empty value or invalid name leaves the site colors in place. Use an [installed scheme](https://github.com/nunocoracao/blowfish/tree/v3.12.0/assets/css/schemes) without the `.css` suffix. This adds one small stylesheet on pages with an override. Its variables also come after the site's bundled `custom.css`, so check any custom color overrides.

I tested Blowfish 3.12.0 with Hugo 0.171.0 and scripted Chromium 159 checks. Six pages under a URL subpath kept their content and an existing head tag. The Fire and Forest links had distinct computed colors in both modes. Untagged pages, a missing palette and a path-like value kept the default. The build also worked after changing an article and switching the site's fingerprint setting from SHA-512 to SHA-384.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
