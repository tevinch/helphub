# Show new downloads first and keep source files alphabetical in Oil

Calling `oil.set_sort()` on every directory change also changes the other Oil windows. In [v2.16.0](https://github.com/stevearc/oil.nvim/blob/v2.16.0/lua/oil/view.lua), it updates one shared sort list and refuses to change it when an Oil buffer has pending edits.

You can give that shared list a key that varies by directory. [directory_sort.lua](directory_sort.lua) checks the **entry’s parent URL**, even when Oil is drawing a background window.

- In the chosen folder, later creation times sort first. Names break ties.
- In other folders the extra key is always zero, so Oil uses its normal name comparison.
- The initial `type` key keeps directories first. Remove that pair if you want to mix files and directories.

## Use it in your setup

Save the file under `lua/directory_sort.lua` in your Neovim configuration. Set the sort field in your existing Oil configuration before opening any directories.

```lua
local order = require("directory_sort")("~/Downloads")
require("oil").setup({
  view_options = { sort = order },
})
```

Keep your other options in the same setup call. This applies to that exact local path, excluding its subdirectories. Use the directory Oil actually opens if you have a symlink. There’s no file to create in each checkout. An explicit change through `gs` still replaces the shared sort list.

This uses Oil’s internal column registry, constants and cache. Check the script after upgrading. When Oil has no cached stat, the key reads metadata synchronously at most once per entry per sort in the chosen directory. That can be slow in a large folder. Use it on a local filesystem with reliable `birthtime` values. This is creation time, which can differ from the time a file was downloaded. Missing timestamps get zero.

## Reproduce the split-window check

Set `OIL_DIR` to your local checkout. The test needs a filesystem that distinguishes creation times 50 ms apart.

```sh
OIL_DIR=/path/to/oil.nvim nvim --clean --headless -l verify.lua
```

The check opens two directories, puts the older file’s modification time ahead of the newer one, and checks both orders twice. It leaves an unsaved edit in the source window, refreshes Downloads, and opens the newest file. It verifies the pending entry was neither discarded nor written to disk.

Tested on macOS with Neovim 0.13.0 and Oil v2.16.0 and 4111fbea. Other platforms and remote adapters are untested.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
