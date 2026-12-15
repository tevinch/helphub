# Wait for a pause before sending workspace symbol queries

Keep MiniExtra’s result formatting and jump behavior while typing a query like `getPrim`. [live.lua](./live.lua) delays the live picker’s own matcher. It uses the [MiniPickStart event and active picker options](https://nvim-mini.org/mini.nvim/doc/mini-pick.html) so there’s no need to reimplement the [workspace symbol formatter](https://github.com/nvim-mini/mini.nvim/blob/v0.18.0/lua/mini/extra.lua#L2012-L2089).

## Use it

Save `live.lua` as `lua/live_symbols.lua` under your Neovim configuration directory. After setting up `mini.pick` and `mini.extra`, choose a free mapping.

```lua
local live = require('live_symbols')
vim.keymap.set('n', '<leader>ws', function()
  live(300)
end, { desc = 'Find a workspace symbol' })
```

From a source buffer with a language server that supports `workspace/symbol`, press the mapping and type the name. After 300 ms of quiet, the picker runs its normal request. Use **Ctrl-N** and **Enter** to open the next result. Change the delay in milliseconds or pass your usual picker options as the second argument, for example `live(250, { source = { name = 'Methods' } })`. Leave `source.match` at its default.

## What gets delayed

The one-time event runs when this picker starts. It saves the matcher that MiniExtra installed and wraps it for this picker. Each timer checks the query counter and the active matcher. The checks discard pending work after another edit, a close, or a switch to local refinement. Clearing the prompt goes straight to the native empty-query handler.

A pause longer than the delay can send an intermediate query. The wrapper does not cancel requests already sent or change how late responses are handled. With several language servers attached, each eligible server can receive the request. Regular calls to `MiniExtra.pickers.lsp` keep their existing behavior.

## Reproduce the check

In a shell, from this example directory, use a fresh headless instance with Python 3 on PATH. Point `MINI` at a checkout of mini.nvim v0.18.0.

```sh
MINI=/path/to/mini.nvim nvim --headless -n -i NONE -u NONE -c 'luafile check.lua'
```

[check.lua](./check.lua) starts a small [stdio test server](./symbols.py) and feeds keys to Neovim. With Neovim 0.13.0 the server recorded seven queries for the original picker and one for each of two delayed runs. Both formatted rows matched the baseline. Selecting the second row opened `Demo.java` at line 3. The check also covers two pauses, clearing the prompt and closing it with a timer pending before opening another picker. This tests request timing and navigation. It does not measure jdtls performance on a Maven project.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
