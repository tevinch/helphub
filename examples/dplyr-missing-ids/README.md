# Give each missing ID its own group in dplyr

For a case history, an unknown ID tells you nothing about whether two rows belong to the same case. Keep the original ID column and add a second grouping key just for this calculation.

```r
library(dplyr)

stopifnot(!".case_row" %in% names(temp_dat))
by_case <- temp_dat |>
  ungroup() |>
  group_by(uuid, .case_row = if_else(is.na(uuid), row_number(), 0L))

observed <- by_case |>
  mutate(min_year = min(year), max_year = max(year), n_obs = n()) |>
  ungroup() |>
  select(-.case_row)
```

For each known ID the second key is always zero. For a missing ID it's the row's position. The two keys stay in separate columns, so factor levels and strings such as `"0"` or `"NA"` are safe. [Computed grouping variables](https://dplyr.tidyverse.org/reference/group_by.html) are evaluated on the ungrouped input.

## Count cases without merging the missing rows again

Using `distinct(uuid)` after dropping the second key would keep only one missing ID. Instead, calculate one row per group while both keys are available.

```r
by_case |>
  summarise(n_obs = n(), .groups = "drop") |>
  count(n_obs)
```

For 49 missing IDs, 20 pairs and 85 triples the result is

| Observations per case | Cases |
| --- | --- |
| 1 | 49 |
| 2 | 20 |
| 3 | 85 |

That's 154 cases and 344 observations. If you need to keep a representative row, use `by_case |> slice_head(n = 1) |> ungroup() |> select(-.case_row)`.

Continue using `group_by(year, sex)` for a summary where missing values should share a group. For a composite case key, group by all the original components and use a condition such as `is.na(site) | is.na(uuid)` for the temporary key.

## Run the example

With dplyr installed, run `Rscript --vanilla cases.R`. [cases.R](cases.R) contains a small factor example and a deterministic 344-row reconstruction of the frequencies. It verifies the years and counts for every row, checks the totals after reordering and preserves the input columns. It also handles an empty input without calling `min()` or `max()` on zero values. Tested with R 4.6.2 and dplyr 1.2.1.

This example assumes an in-memory data frame, an unused helper name and available output names. The temporary key is local to the current calculation. Don't use it to join separate extracts. As in the original calculation, a missing year propagates through `min()` and `max()`.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
