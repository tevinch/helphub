# Run with Rscript demo.R after installing testthat and vdiffr.
# Both branches run on this machine. A selector substitutes for the OS check.
library(testthat)

fixture <- tempfile("variant-example-")
root <- file.path(fixture, "tests", "testthat")
dir.create(root, recursive = TRUE)
writeLines(c("Package: variantdemo", "Version: 0.0.1",
             "Config/testthat/edition: 3"), file.path(fixture, "DESCRIPTION"))
write_case <- function(platform) {
  code <- c(
    'test_that("the plot matches the baseline", {',
    '  announce_snapshot_file(name = "facet.svg")',
    sprintf('  platform <- "%s"', platform),
    '  selected <- Sys.getenv("EXAMPLE_VARIANT")',
    '  skip_if(selected != "both" && selected != platform, "Other variant")',
    '  vdiffr::expect_doppelganger("facet", function() plot(1:3),',
    '                             variant = platform, cran = TRUE)',
    '  cat(platform, "\\n", file = Sys.getenv("EXAMPLE_VISITS"), append = TRUE)',
    '})'
  )
  writeLines(code, file.path(root, paste0("test-plot-", platform, ".R")))
}
write_case("linux")
write_case("windows")
visits <- tempfile()
Sys.setenv(EXAMPLE_VISITS = visits)

run <- function(selected) {
  Sys.setenv(EXAMPLE_VARIANT = selected)
  test_dir(root, reporter = "summary", stop_on_failure = TRUE)
}
snapshots <- file.path(root, "_snaps", c("linux", "windows"),
                       c("plot-linux", "plot-windows"), "facet.svg")
run("both")
stopifnot(all(file.exists(snapshots)))
original <- tools::md5sum(snapshots)
run("linux")
stopifnot(identical(tools::md5sum(snapshots), original))
run("windows")
stopifnot(identical(tools::md5sum(snapshots), original))
stopifnot(identical(trimws(readLines(visits)), c("linux", "windows", "linux", "windows")))
cat("Both baselines survived both runs.\n")
