#!/usr/bin/env python3
"""Wait for the latest observed workflow runs on one commit and branch."""
import argparse
import json
import subprocess
import sys
import time


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", help="OWNER/REPO; defaults to gh's current repository")
    parser.add_argument("--branch", help="defaults to the current local branch")
    parser.add_argument("--commit", help="defaults to the local HEAD commit")
    parser.add_argument("--expect", action="append", default=[], metavar="WORKFLOW",
                        help="required workflow name or numeric ID; repeat as needed")
    parser.add_argument("--interval", type=float, default=3, help="poll interval in seconds")
    parser.add_argument("--settle", type=float,
                        help="quiet seconds after completion (default: 0 with --expect, otherwise 6)")
    parser.add_argument("--discovery-timeout", type=float, default=60,
                        help="seconds to wait for initial/required workflows to appear")
    parser.add_argument("--timeout", type=float, default=1800, help="overall timeout in seconds")
    args = parser.parse_args()
    if args.settle is None:
        args.settle = 0 if args.expect else 6
    if min(args.interval, args.discovery_timeout, args.timeout) <= 0 or args.settle < 0:
        parser.error("timeouts and interval must be positive; settle must be nonnegative")

    def git(*words):
        return subprocess.check_output(["git", *words], text=True, stderr=subprocess.PIPE).strip()

    commit = args.commit or git("rev-parse", "HEAD")
    branch = args.branch or git("branch", "--show-current")
    if not branch or not commit:
        raise ValueError("A branch and commit are required; use --branch for a detached HEAD")
    print(f"Waiting for {branch} at {commit}", flush=True)
    start = time.monotonic()
    signature = None
    complete_since = None
    fields = ("databaseId,workflowDatabaseId,workflowName,event,number,attempt,"
              "headBranch,headSha,status,conclusion,url")
    command = ["gh", "run", "list", "--branch", branch, "--commit", commit,
               "--limit", "1000", "--json", fields]
    if args.repo:
        command += ["--repo", args.repo]
    while True:
        remaining = args.timeout - (time.monotonic() - start)
        if remaining <= 0:
            raise ValueError("Timed out while waiting for workflow completion")
        result = subprocess.run(command, capture_output=True, text=True, timeout=min(30, remaining))
        if result.returncode:
            raise ValueError(result.stderr.strip() or "gh run list failed")
        rows = json.loads(result.stdout)
        if len(rows) >= 1000:
            raise ValueError("Run list reached its 1000-run cap; refusing an incomplete result")
        latest = {}
        for row in rows:
            if row["headBranch"] != branch or row["headSha"] != commit:
                continue
            key = (row["workflowDatabaseId"], row["event"])
            rank = lambda item: (item["number"], item["attempt"], item["databaseId"])
            if key not in latest or rank(row) > rank(latest[key]):
                latest[key] = row
        runs = sorted(latest.values(), key=lambda item: item["databaseId"])
        found = {str(row["workflowDatabaseId"]) for row in runs}
        found.update(row["workflowName"] for row in runs)
        missing = set(args.expect) - found
        if not runs or missing:
            if time.monotonic() - start >= args.discovery_timeout:
                detail = "Missing expected workflows: " + ", ".join(sorted(missing)) if missing else "No runs found"
                raise ValueError(detail + " for this branch/commit within the discovery timeout")
            complete_since = None
        else:
            current = tuple((row["databaseId"], row["attempt"], row["status"], row["conclusion"])
                            for row in runs)
            if current != signature:
                signature, complete_since = current, None
            if all(row["status"] == "completed" for row in runs):
                now = time.monotonic()
                if complete_since is None:
                    complete_since = now
                if now - complete_since >= args.settle:
                    for row in runs:
                        print(f"{row['workflowName'] or row['workflowDatabaseId']}: "
                              f"{row['conclusion']} ({row['url']})")
                    if all(row["conclusion"] == "success" for row in runs):
                        print(f"{len(runs)} workflow runs succeeded")
                        return 0
                    return 1
            else:
                complete_since = None
        time.sleep(min(args.interval, max(0, args.timeout - (time.monotonic() - start))))


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print("Interrupted", file=sys.stderr)
        sys.exit(130)
    except subprocess.TimeoutExpired:
        print("Timed out while reading workflow status", file=sys.stderr)
        sys.exit(2)
    except (ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError) as error:
        print(error, file=sys.stderr)
        sys.exit(2)
