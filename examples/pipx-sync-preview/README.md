# Preview pipx manifest changes before pruning

A pin protects a **declared** tool from an update. If the manifest omits that environment altogether, it can still appear in the prune list. Review that list separately.

[preview.py](preview.py) prints a JSON plan for one existing pipx home. It uses pipx 1.21.5's own manifest parser and metadata reader. It does not run sync, invoke a package installer, take locks, recover transactions, expose apps or remove anything.

## Run

Use Python 3.11 or later in a separate virtual environment with pipx 1.21.5 installed. Only use this version of the example when the target sync also uses 1.21.5. The helper depends on private pipx functions and rejects other versions.

From this folder, supply your trusted local manifest and the absolute path to the pipx home you intend to inspect. Select the **parent** of `venvs`. Stop concurrent changes to that store first.

```sh
python -I -B preview.py ./tools.toml --home /path/to/pipx-home
python -I -B preview.py ./tools.toml --home /path/to/pipx-home --prune
```

Both commands only preview. The second includes potential removals. Confirm that the returned `home` points to the intended store before interpreting the results.

```json
{
  "pipx": "1.21.5",
  "home": "/path/to/pipx-home",
  "actions": [
    {"environment": "kept", "action": "force_install"},
    {"environment": "fixed", "action": "skip_pinned"},
    {"environment": "fresh-dev", "action": "install"}
  ],
  "prune_requested": true,
  "uninstall_only_if_sync_succeeds": ["old", "old-pinned"]
}
```

- `install` means the requested environment is absent or empty.
- `force_install` means pipx requests a forced install for an existing unpinned tool, even if its recorded requirement already matches. This can reuse the environment.
- `skip_pinned` means the declared environment's main package is pinned.
- `uninstall_only_if_sync_succeeds` lists environment names that would reach the prune step. A declared tool's installation failure suppresses that step. Without `--prune`, this list is empty.

The [sync and pruning code](https://github.com/pypa/pipx/blob/1.21.5/src/pipx/commands/manifest.py) uses normalized environment names, including suffixes. Compare those names with the manifest's dependency groups. A missing group can place even a pinned environment in the list.

## Limits

This is a snapshot of intended operations. It cannot predict installer failures, lock contents, final package versions, resource collisions or every affected link. Required locks must exist. It refuses pending recovery, unfinished state, redirected stores under `venvs`, or unreadable declared metadata. Treat any failure or nonzero exit as **no usable plan**. Rerun after any store or manifest change. Never feed the removal list to another command.

## Verify with synthetic records

In a disposable virtual environment on a system with symlink support, run the following from this folder.

```sh
python -m pip install pipx==1.21.5
python -I -B check.py
```

[check.py](check.py) creates a temporary fixture, checks the JSON above with and without pruning, then checks a missing lock, a pending transaction and unreadable metadata. It compares file contents, link destinations and modification times across each preview. Its lock placeholder tests the existence check only.

The example was checked with Python 3.12.4 and pipx 1.21.5. In a separate simulation of pipx's sync decisions, the installer, exposure, recovery, locking and removal calls were replaced by test doubles. The unpinned matching tool still requested a forced install. Both undeclared tools reached the simulated removal step on success and neither did after an injected installation failure.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
