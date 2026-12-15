"""Adapt argv for a CLI whose only value-taking option is --flag."""


def for_dash(argv: list[str]) -> list[str]:
    args = iter(argv)
    result = []
    for token in args:
        if token == "--":
            result.extend([token, *args])
            break
        if token == "--flag":
            value = next(args, None)
            if value is not None:
                token = f"--flag={value}"
        result.append(token)
    return result
