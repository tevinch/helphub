# Link two source-only roxygen2 helpers

For two helpers marked `@noRd`, write their cross-reference as a native Rd link inside the roxygen comment. The rest of the block can keep using Markdown.

```r
#' First internal helper
#'
#' See \code{\link{foo2}()} for the next step.
#' @noRd
foo <- function() foo2()

#' Second internal helper
#' @noRd
foo2 <- function() 42L
```

With `Roxygen: list(markdown = TRUE)` in `DESCRIPTION`, roxygen2 attempts to resolve a Markdown reference such as `[foo2()]` as it processes the block. When both helpers have `@noRd`, the target has no help topic. Writing this particular reference in Rd syntax preserves the intended link until you choose to build the help pages.

To preview both pages, temporarily remove `@noRd` from both blocks and run `roxygen2::roxygenize()`. Install the package into a temporary library and open its help for `foo`. The link leads to the help for `foo2`. The functions can stay internal throughout. Restore the two tags and rerun roxygen2 to remove the temporary generated Rd files from the package source.

An Rd link names its target explicitly. Keep the target alias in sync if you rename the helper, and include its page whenever you generate the referring page.

The [complete source](helpers.R) is ready to put in a package's `R/` directory. To run the check, put `R` and `Rscript` on your path, install roxygen2, and run `python3 verify.py`. It creates a temporary package, reproduces the original diagnostic, checks both documentation modes, follows the generated link through R's local help server, and restores the source-only build. Tested with roxygen2 8.1.2.

[roxygen2 documentation tags](https://roxygen2.r-lib.org/reference/tags-rd.html) · [R extensions manual, cross-references](https://cran.r-project.org/doc/manuals/r-release/R-exts.html#Cross_002dreferences)

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
