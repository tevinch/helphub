"""Resolve group shortcuts, then format the native Just listing."""
import subprocess
import sys

GROUP_ALIASES = {
    "nas": "synology",
    "gh": "github-cli",
    "omp": "oh-my-posh",
}


def main():
    just, justfile, requested = sys.argv[1:]
    group = GROUP_ALIASES.get(requested, requested)
    args = [just, "--justfile", justfile, "--color", "never", "--list"]
    if group:
        args.append(f"--group={group}")

    result = subprocess.run(args, stdout=subprocess.PIPE, encoding="utf-8")
    if result.returncode:
        return result.returncode

    aliases_by_heading = {f"[{name}]": alias for alias, name in GROUP_ALIASES.items()}
    lines = result.stdout.split("\n")
    for index, line in enumerate(lines):
        alias = aliases_by_heading.get(line.lstrip())
        if alias is not None:
            lines[index] = f"{line}  [alias: {alias}]"
    sys.stdout.write("\n".join(lines))
    return 0


if __name__ == "__main__":
    sys.exit(main())
