# Wait for workflows on the current commit

Run this from your Git checkout to wait for CI without choosing a run interactively:

```sh
python3 wait-current.py --expect Build --expect Tests
```

Use your workflow names, or their numeric workflow IDs, with `--expect`. Repeat it for each workflow that must appear. Names should be unique; use IDs when workflow files share a display name. This requires Python 3 and an already configured GitHub CLI; it uses the CLI's normal repository and authentication settings. It does not change the repository or start, cancel, or rerun workflows.

The script reads the local branch and HEAD once, then polls the supported `gh run list --branch BRANCH --commit SHA --json ...` command. For each workflow and triggering event, it keeps the newest run number and attempt. It waits until all those runs finish, including when one has already failed, then prints their conclusions and URLs. Older failed runs on the same commit do not override a newer successful run.

Exit codes:

- `0`: every selected latest run concluded `success`.
- `1`: all selected runs finished, and at least one concluded something else, including `cancelled`, `skipped`, or `neutral`.
- `2`: status could not be established, such as an API error, no runs, a missing expected workflow, a timeout, or the 1,000-run safety cap.
- `130`: interrupted with Ctrl-C.

For a detached HEAD or a different repository:

```sh
python3 wait-current.py --repo OWNER/REPO --branch feature --commit FULL_SHA --expect CI
```

Discovery waits up to 60 seconds for initial and required workflows. With `--expect`, already completed workflows return immediately. Without it, the result must stay unchanged for six seconds after completion. The overall timeout is 30 minutes. Adjust `--discovery-timeout`, `--settle`, `--interval`, or `--timeout` in seconds when needed.

GitHub has no single pipeline boundary covering workflows that have not been created yet. Without `--expect`, this waits only for the workflows observed during the discovery and settling period. Give the expected names or IDs when late creation matters. Each expected workflow needs at least one matching run; this does not predict every future event type for that workflow. A future rerun, a workflow chained onto a different commit, or a workflow appearing after the final status check is outside that observed result. The local HEAD must already have been pushed for matching runs to exist.

For a branch with an open pull request, `gh pr checks --watch` follows the checks reported on that PR. Add `--required` to watch only required checks. This can include checks provided by services outside GitHub Actions. [GitHub CLI manual](https://cli.github.com/manual/gh_pr_checks)

For one known run, the built-in command is enough:

```sh
gh run watch RUN_ID --exit-status
```

The aggregate recipe uses `gh run list` instead of relying on `watch`, so it can keep checking multiple workflows together. See the official [list](https://cli.github.com/manual/gh_run_list) and [watch](https://cli.github.com/manual/gh_run_watch) manuals.

Optional macOS spoken notification, preserving the wait result:

```sh
python3 wait-current.py --expect Build --expect Tests
ci_result=$?
case "$ci_result" in
  0) say "$(basename "$PWD") succeeded" ;;
  1) say "$(basename "$PWD") failed" ;;
esac
(exit "$ci_result")
```

Validation: scripted integration checks use the real GitHub CLI 2.106.1 with a local HTTPS API fixture and isolated configuration. They cover completion, failures, late runs, expected workflows, reruns, exact branch and commit selection, errors, timeouts, the run cap, and interruption. They do not validate live GitHub Actions or spoken output.

To rerun the checks on macOS or Linux with `gh`, Git, Python 3, and OpenSSL installed:

```sh
python3 test_wait.py
```

The checks create their own temporary configuration and use a dummy local fixture credential. They make no live GitHub requests. To choose a particular `gh` binary, set `GH_TEST_BINARY` to its executable path.

## Optional coffee

If this saved you time and you’d like to buy me a coffee, thank you. It’s entirely optional:

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
