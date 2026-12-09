# Keep visual snapshots for tests skipped on another platform

When separate test files cover Linux and Windows, switching systems can leave the skipped file's SVGs looking unused to testthat. Announce each expected SVG inside its originating test file, **before every platform or dependency skip**. Then run the visual comparison as usual on the matching platform.

For example, in the Linux test file:

```r
test_that("the interaction facets match", {
  announce_snapshot_file(name = "plot-interaction-facets-1.svg")
  skip_on_os(c("mac", "solaris", "windows"))
  skip_if_not_installed("vdiffr")
  skip_on_cran()

  # Call your existing plot here.
  vdiffr::expect_doppelganger(
    "plot-interaction-facets-1", function() plot(1:3), variant = "linux"
  )
})
```

Use the same arrangement in the Windows file with its own SVG names, Windows variant and platform check. A file-wide `skip_on_os()` at the top would run before the announcement. Move each guard inside the relevant test, after its announcements. Use each actual SVG basename as shown under `_snaps`; vdiffr normalizes its plot titles when generating names. Announcing only files still expected by the tests lets cleanup remove genuinely obsolete snapshots.

## Try the full sequence

Install `testthat` and `vdiffr`, then run `Rscript demo.R` in a local session. The example creates two test files in a temporary directory, builds both SVG baselines, selects the Linux branch, then selects the Windows branch. It checks both file hashes after each full suite and records which comparison actually ran. The branch selector exercises both paths on one machine.

[Announcing snapshots in the testthat reference](https://testthat.r-lib.org/reference/expect_snapshot_file.html#announcing-snapshots)

## Optional coffee

If this helped keep your visual tests intact, you're welcome to buy me a coffee. That's entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
