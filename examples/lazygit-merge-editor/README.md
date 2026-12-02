# Choose conflict blocks from Lazygit

Use Lazygit to open VS Code's three-way merge editor when you want to accept one side of each conflict with a click. Git supplies both input versions, their shared base, and the file where VS Code saves the result.

## Configure the repository

Run `code --version` to check that the VS Code command is available to the terminal launching Lazygit. Set these options in the repository where you want to use it.

```sh
git config --local merge.tool vscode-three-way
git config --local mergetool.vscode-three-way.cmd \
  'code --wait --merge "$LOCAL" "$REMOTE" "$BASE" "$MERGED"'
```

`--wait` keeps Git waiting while you resolve the file. The single quotes preserve the four variables for Git to expand at launch. Use `git config --local --get merge.tool` before changing the setting if you want to keep the name of your previous tool. [Git mergetool](https://git-scm.com/docs/git-mergetool) · [VS Code CLI](https://code.visualstudio.com/docs/configure/command-line)

## Resolve two blocks

1. In Lazygit's **Files** panel, highlight a file with merge conflicts and press **`M`**. Choose **Open external merge tool** or press **`m`**. The menu starts `git mergetool`, which can visit other unmerged files too. If Git prompts before launching the editor, press Enter.
2. Select the **Merging** tab for your file if the VS Code Welcome page is in front. Read the two input panes. In the first conflicting block, click the accept control next to the version you want in that block. For the second block, use the control next to the other input's text. The input titles vary with how VS Code opens the file, so use the text to identify the side. The **Result** pane should contain your chosen version of each block.
3. Check that the Result pane shows **0 Conflicts Remaining**. Save the result and close the **Merging** tab so Git can continue. Return to Lazygit and inspect the staged diff. If Git asks whether the merge succeeded, confirm only after you've checked the saved result. Git may also keep a `.orig` backup depending on your existing configuration.

For a plain text example, suppose your current branch has `CURRENT_A` and `CURRENT_B`, and the other branch has `INCOMING_A` and `INCOMING_B`, with separate conflicts around A and B. Accept `CURRENT_A` beside the first conflict and `INCOMING_B` beside the second. The staged file should contain those two lines and the unchanged text between them. `git ls-files -u` should be empty after all files are resolved.

The in-terminal alternative is **Enter** on the conflicted file, **Up/Down** to select a hunk, **Space** to apply it, and **Left/Right** to move between conflicts. [Lazygit merge keybindings](https://github.com/jesseduffield/lazygit/blob/v0.66.3/docs/keybindings/Keybindings_en.md#main-panel-merging)

The click workflow was checked on macOS with Lazygit 0.66.3, Apple Git 2.39.3 and VS Code 1.91.1. The example uses a normal Git merge with two conflicts in one text file.

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
