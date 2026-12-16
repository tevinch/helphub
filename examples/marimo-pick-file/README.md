# Pick a local marimo notebook without browsing the full workspace

For a folder containing both notebooks and large data mounts, use a small terminal browser in front of `marimo edit FILE`. Start it in your own trusted environment where marimo is installed. Only open notebooks you trust. They can execute Python code.

```sh
python -I pick.py "/path/to/my/workspace"
```

Enter the number of a folder to descend, `..` to go back, or `q` to cancel. Directories have a trailing slash. Links have an `@` and can lead outside the starting folder. Choosing a Python file displays its resolved path first. Confirm with `y` only if this is the intended local marimo notebook. Ordinary Python files can also appear in the list.

For an editor without automatic browser launch, use `python -I pick.py --headless "/path/to/my/workspace"` and use the local URL printed by marimo. Keep that URL private.

## Scope

- The picker lists one directory level at a time. It does not recursively inspect data folders. A very wide directory can still be slow to list.
- You can follow a trusted directory link explicitly. The selected file opens at its real path. Check that this is where you want edits saved.
- This is an external picker for an individual notebook. The home page, workspace limits and discovery rules remain unchanged. The picker leaves the launch directory alone. marimo and notebook code may perform their own file access after launch.
- To check the list and command construction on a system that supports symlinks, run `python -B check.py`. This uses empty temporary files and replaces the launch with a test double. It checks which folders the picker scans, cancellation, a declined confirmation, repeated navigation and a filename containing spaces.

A separate local check on macOS with Python 3.12.4 and marimo 0.26.1 selected a directory symlink, confirmed a notebook named `Draft one.py`, and opened it with `--headless`. A scripted Firefox 162 session found the expected notebook title and cell text. The source bytes were unchanged. This was a small fixture, without a large network mount.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
