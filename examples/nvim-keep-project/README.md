# Change a wider working directory and keep the current project

[Neovim 0.13](https://neovim.io/doc/user/editing/#current-directory) clears the current tab and window directories on `:cd`. A `:tcd` clears the current window directory. For [a session with several projects](https://github.com/neovim/neovim/issues/43396), use [keep_project.lua](keep_project.lua) when you want those overrides to survive.

Place the file at `lua/keep_project.lua` under your Neovim config directory. Call it from Lua with an existing directory, for example

```lua
local change = require("keep_project")
change("cd", vim.fn.expand("~/work"))        -- new global fallback
change("tcd", vim.fn.expand("~/work/docs"))  -- new tab fallback
```

Only present overrides get restored. `haslocaldir(-1, 0)` checks the tab and `haslocaldir(0)` checks the window, even when their paths happen to match. `getcwd(-1, 0)` and `getcwd(0)` fetch those values without a buffer overlay. Calling `getcwd()` twice could save the same buffer path into both slots.

If a window already has a project, relative reads still use that project after either call. Run `:verbose pwd` to see the active scope. With no buffer override, `:lcd!` reveals the tab fallback and then `:tcd!` reveals the global one. An existing `:bcd` stays in effect until you change or unset it.

Pass a literal path. Relative paths resolve from the current effective directory. This helper does not interpret shell syntax, `cdpath` lookups or the special `-` history argument. It runs normal directory commands, so directory hooks may see intermediate changes and previous-directory history can change. Use it with stable directories, `noautochdir` and hooks that leave the current context in place. It is not atomic if a directory disappears or a hook interrupts restoration.

## Check it in an isolated session

Run `nvim --clean --headless -l verify.lua` from this directory. Tested with Neovim 0.13.0 on macOS. The script first checks that bare `:cd` loses both overrides. It then checks relative file reads through a buffer, a window, a tab and the global fallback, an unsaved edit, a split, another tab, equal paths in different scopes and the absence of new local overrides where none existed.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
