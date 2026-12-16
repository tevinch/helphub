library(dplyr)

# A complete ID determines the group. Each missing ID gets a separate row.
case_groups <- function(data) {
  stopifnot(!".case_row" %in% names(data))
  data |>
    ungroup() |>
    group_by(uuid, .case_row = if_else(is.na(uuid), row_number(), 0L))
}

observations <- function(data) {
  case_groups(data) |>
    mutate(min_year = if (n() > 0) min(year) else year,
           max_year = if (n() > 0) max(year) else year, n_obs = n()) |>
    ungroup() |>
    select(-.case_row)
}

case_counts <- function(data) {
  case_groups(data) |>
    summarise(n_obs = n(), .groups = "drop") |>
    count(n_obs)
}

# Known IDs here include the strings "0" and "NA".
small <- tibble(
  uuid = factor(c("0", NA, "NA", "0", NA, "NA")),
  year = c(2007, 2007, 2008, 2009, 2009, 2007)
)
result <- observations(small)
stopifnot(
  identical(result$uuid, small$uuid),
  identical(result$year, small$year),
  identical(result$n_obs, c(2L, 1L, 2L, 2L, 1L, 2L)),
  identical(result$min_year, c(2007, 2007, 2007, 2007, 2009, 2007)),
  identical(result$max_year, c(2009, 2007, 2008, 2009, 2009, 2008)),
  !is_grouped_df(result)
)
print(result)

# Reconstruct the frequencies without relying on random missingness.
cases <- tibble(
  uuid = c(rep(NA_character_, 49), rep(paste0("p", 1:20), each = 2),
           rep(paste0("t", 1:85), each = 3)),
  year = c(rep_len(2007:2009, 49), rep(2007:2008, 20), rep(2007:2009, 85)),
  row_id = seq_len(344L)
)
for (data in list(cases, cases |> arrange(desc(year), row_id))) {
  out <- observations(data)
  missing <- is.na(data$uuid)
  pairs <- startsWith(coalesce(data$uuid, ""), "p")
  freq <- case_counts(data)
  stopifnot(
    nrow(out) == 344L,
    identical(out[names(data)], data),
    sum(missing) == 49L,
    all(out$n_obs == ifelse(missing, 1L, ifelse(pairs, 2L, 3L))),
    all(out$min_year == ifelse(missing, data$year, 2007L)),
    all(out$max_year == ifelse(missing, data$year, ifelse(pairs, 2008L, 2009L))),
    identical(freq$n_obs, 1:3),
    identical(freq$n, c(49L, 20L, 85L)),
    sum(freq$n) == 154L,
    sum(freq$n * freq$n_obs) == nrow(data)
  )
}
print(freq)
