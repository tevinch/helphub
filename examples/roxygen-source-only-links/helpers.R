#' First internal helper
#'
#' See \code{\link{foo2}()} for the next step.
#' @noRd
foo <- function() {
  foo2()
}

#' Second internal helper
#'
#' Returns the example value.
#' @noRd
foo2 <- function() {
  42L
}
