# Switch diff layout independently in Lazygit

Use two Lazygit renderer entries, one for Difftastic and one for OmniDiff. Press `|` to switch renderers and **F8** to switch layouts. Both renderers read the same preference, so a renderer switch keeps the layout.

## Set up the keys

In a POSIX environment, use Git, Python 3.9 or later, and `lazygit`, `difft`, and `omnidiff` on your PATH. The example was tested on macOS arm64 with [Lazygit 0.66.3](https://github.com/jesseduffield/lazygit/releases/tag/v0.66.3), [Difftastic 0.72.0](https://github.com/Wilfred/difftastic/releases/tag/0.72.0), and [OmniDiff 0.6.0](https://github.com/ivankovic/omnidiff/releases/tag/v0.6.0).

Copy the `lazygit-diff-layout` executable to a directory on your PATH. Then merge [lazygit.yml](lazygit.yml) into your Lazygit configuration. Use `lazygit --print-config-dir` to locate it. Use the two example entries as the `git.diffRenderers` list so the cycle has just two choices. Add the F8 command to your `customCommands` list. Change `'<f8>'` if your terminal captures it or your config already uses that key.

1. Open a modified file in Lazygit's Files panel. The example starts with Difftastic side-by-side.
2. Press `|` to see OmniDiff side-by-side.
3. Press **F8** to see OmniDiff stacked.
4. Press `|` again to see Difftastic inline. Press **F8** again to return to two columns.

The preference starts at side-by-side and is saved under the current Git worktree's metadata directory. Linked worktrees get separate preferences. From the Files panel, Lazygit refreshes the displayed diff after the shortcut finishes. Keep the diff pane wide enough for two columns, since OmniDiff can fall back to stacked output in a narrow pane. [Lazygit renderer configuration](https://github.com/jesseduffield/lazygit/blob/v0.66.3/docs/Custom_DiffRenderers.md) · [OmniDiff layout behavior](https://github.com/ivankovic/omnidiff/blob/v0.6.0/docs/README.md#headless--batch-mode)

## Reproduce the terminal check

With `pexpect` and `pyte` installed in a Python environment, run `python verify.py` from this directory. It creates a temporary Git repository and drives Lazygit in a 170-column terminal. It checks both layouts in both renderers, the selected file and Files panel focus, and separate preferences for a linked worktree.

## Optional coffee

If the example saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
