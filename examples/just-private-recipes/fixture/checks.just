# Check a sample result.
scan:
    @touch recipe-ran

# Prepare the checks.
[private]
_prepare:
    @touch recipe-ran

[private]
alias prep := _prepare
