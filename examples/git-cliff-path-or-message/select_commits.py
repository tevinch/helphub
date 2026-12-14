"""Render a git-cliff changelog for a path glob or a commit subject pattern."""

import argparse
import json
import re
import subprocess


def select(releases, paths, pattern, both=False):
    # Path filtering can move a commit to a different release. Use only its ID.
    ids = {c["id"] for release in paths for c in release["commits"]}

    def keep(commit):
        in_path = commit["id"] in ids
        subject = commit["raw_message"].partition("\n")[0]
        matches = pattern.search(subject) is not None
        return (in_path and matches) if both else (in_path or matches)

    for release in releases:
        current = release
        while current:
            current["commits"] = [c for c in current["commits"] if keep(c)]
            current = current.get("previous")
    return [r for r in releases if r["commits"]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", help="Quoted git-cliff glob relative to the repository root")
    parser.add_argument("subject", help="Python regular expression for the subject line")
    parser.add_argument("--both", action="store_true", help="Require both matches")
    parser.add_argument("--config", help="Path to a git-cliff config")
    parser.add_argument("--range", help="Git revision range, e.g. v1.0.0..HEAD")
    args = parser.parse_args()
    try:
        pattern = re.compile(args.subject)
    except re.error as exc:
        parser.error(str(exc))

    cliff = ["git-cliff", "--no-exec"]
    if args.config:
        cliff.extend(["--config", args.config])

    def context(*flags):
        command = [*cliff, "--context", *flags]
        if args.range:
            command.extend(["--", args.range])
        return json.loads(subprocess.check_output(command))

    selected = select(context(), context("--include-path", args.path), pattern, args.both)
    if selected:
        subprocess.run([*cliff, "--from-context", "-"],
                       input=json.dumps(selected).encode(), check=True)


if __name__ == "__main__":
    main()
