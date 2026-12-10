library(writexl)

# Only the first column contains dates. The rest are numeric.
make_values <- function(rows, cols) {
  amounts <- seq_len(rows) / 10
  values <- c(list(Date = as.Date("2026-01-01") + seq_len(rows) - 1L),
              setNames(lapply(seq_len(cols - 1L), function(i) amounts + i),
                       sprintf("measure_%03d", seq_len(cols - 1L))))
  as.data.frame(values, check.names = FALSE)
}

write_report <- function(values, headings, group_widths, output, helper) {
  stopifnot(nrow(values) > 0L, nrow(headings) >= 2L,
            ncol(headings) == ncol(values), !file.exists(output))
  if (length(group_widths)) {
    stopifnot(all(group_widths > 0L), sum(group_widths) == ncol(values))
  }
  staging <- tempfile(fileext = ".xlsx")
  headers <- tempfile(fileext = ".csv")
  on.exit(unlink(c(staging, headers)), add = TRUE)

  # The native column-name row reserves row 1. Typed missing values reserve the
  # remaining header rows so every data cell already has its final address.
  padded <- values[c(rep(NA_integer_, nrow(headings) - 1L), seq_len(nrow(values))), ,
                   drop = FALSE]
  report <- xl_sheet(padded, cols = xl_col_spec(names(values)[-1L],
                                               format = xl_num_format("0.00")))
  write_xlsx(list(Report = report), staging, constant_memory = TRUE)
  write.table(headings, headers, sep = ",", row.names = FALSE, col.names = FALSE,
              quote = TRUE, na = "", fileEncoding = "UTF-8", qmethod = "double")
  status <- system2("python3", shQuote(c(helper, staging, headers,
                                         paste(group_widths, collapse = ","), output)))
  if (status != 0L) stop("The report could not be created")
}

args <- commandArgs(trailingOnly = TRUE)
if (length(args) != 3L || !args[1] %in% c("two", "three")) {
  stop("Run Rscript make_report.R two|three row-count new-report.xlsx")
}
large <- args[1] == "three"
n <- as.integer(args[2])
stopifnot(!is.na(n), n >= 1L, n <= 1048573L)
cols <- if (large) 324L else 122L
df <- make_values(n, cols)
codes <- sprintf("CR%04d", seq_len(cols))
headers <- rbind(codes, names(df))
widths <- integer()
if (large) {
  widths <- rep(6L, 47L)
  widths[seq_len(42L)] <- 7L
  titles <- rep("", cols)
  titles[cumsum(c(1L, head(widths, -1L)))] <- paste("Section", seq_along(widths))
  headers <- rbind(titles, names(df), codes)
}
this_file <- sub("^--file=", "", grep("^--file=", commandArgs(FALSE), value = TRUE)[1])
write_report(df, headers, widths, args[3], file.path(dirname(this_file), "write_headings.py"))
