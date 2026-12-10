# Choose which Markdown files reach a pkgdown site

pkgdown 2.2.1 builds pages from Markdown in the package root and `.github/`. A clean build from a filtered snapshot lets you keep those files in the package repository and leave selected ones out of the published site.

Add [build-site.sh](build-site.sh) to a Git repository whose root is the package. Edit its `git archive` exclusions to match your development files. This example excludes `STYLE.md`, Markdown matching `.github/internal-*.md`, and the previous `docs/` output. Use an exact path for one file or the `:(top,glob,exclude)` form for a pattern.

From the package checkout, with Git, R, pkgdown, Pandoc and your package's usual build dependencies installed, run:

```sh
sh build-site.sh ../site-for-publication
```

The output directory must be new. The script builds committed files at `HEAD`, including the package's `_pkgdown.yml`, with the destination set to a fresh `docs/` inside the snapshot. It copies that result to `../site-for-publication`. Publish that directory as the entire site artifact. On a host that merges uploads, a previously published file can survive until it is removed from the deployed destination. The build leaves your checkout and its Markdown files in place.

The snapshot contains tracked, committed files from the package repository. If your build generates inputs, generate them inside the snapshot before calling `build_site()`. Repositories that use submodules or Git LFS for required inputs also need to bring the actual files into the snapshot. Set the site's `url` in `_pkgdown.yml` and the package's repository URL in `DESCRIPTION` as usual.

## Verify the result

Two complete pkgdown 2.2.1 builds used the same package sources and configuration, with Bootstrap 5, a site URL, and `llm-docs: true`. The first built directly from the checkout and included the two development pages. The filtered build omitted both HTML pages, their Markdown companions, their search entries, and their sitemap URLs. It retained the public HTML and Markdown from both source directories. A previously tracked `docs/STYLE.html` was excluded as well.

To repeat the comparison in a tiny test package, add and commit these one-paragraph files. Write a Markdown heading first, then the indicated marker on a separate paragraph.

| File | Text marker |
| --- | --- |
| `STYLE.md` | Privateviolet |
| `.github/internal-editorial.md` | Privateamber |
| `USAGE.md` | Publicindigo |
| `.github/SUPPORT.md` | Publicazure |

Set `url: https://example.org/`, `template: {bootstrap: 5}` and `llm-docs: true` in the fixture's `_pkgdown.yml`. Commit the config too. Run the two builds and compare the results:

```sh
Rscript -e 'pkgdown::build_site(preview = FALSE)'
sh build-site.sh ../site-for-publication
python3 check.py docs ../site-for-publication
```

[pkgdown home-page inputs](https://pkgdown.r-lib.org/reference/build_home.html) · [Building the complete site](https://pkgdown.r-lib.org/reference/build_site.html)

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
