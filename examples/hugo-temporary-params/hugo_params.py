import argparse
import os
import re
import subprocess
import sys


def parameter_name(variable):
    if not variable.startswith("HUGO") or len(variable) < 6:
        return None
    delimiter = variable[4]
    if not delimiter.isascii():
        return None
    parts = variable[5:].split(delimiter)
    if len(parts) == 2 and parts[0].lower() == "params":
        return parts[1].lower()
    return None


def main(argv):
    parser = argparse.ArgumentParser(
        description="Pass temporary site parameters to Hugo.",
        usage="%(prog)s [--param KEY=VALUE ...] -- [Hugo arguments]",
        allow_abbrev=False,
    )
    parser.add_argument("--param", action="append", default=[], metavar="KEY=VALUE")
    split_at = argv.index("--") if "--" in argv else len(argv)
    options = parser.parse_args(argv[:split_at])
    if split_at == len(argv):
        parser.error("separate the helper options from the Hugo arguments with --")

    overrides = {}
    for assignment in options.param:
        key, equals, value = assignment.partition("=")
        if not equals or not re.fullmatch(r"[A-Za-z0-9]+", key):
            parser.error("--param needs KEY=VALUE with an ASCII letter-or-digit key")
        overrides[key.lower()] = value

    child_env = {
        name: value for name, value in os.environ.items()
        if parameter_name(name) not in overrides
    }
    child_env.update({f"HUGO_PARAMS_{key.upper()}": value for key, value in overrides.items()})
    try:
        status = subprocess.run(["hugo", *argv[split_at + 1:]], env=child_env).returncode
    except FileNotFoundError:
        parser.exit(127, "hugo was not found on PATH\n")
    except KeyboardInterrupt:
        return 130
    return status if status >= 0 else 128 - status


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
