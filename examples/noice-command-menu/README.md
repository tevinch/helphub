# Show Noice completions only while typing a colon command

Keep Neovim's native Insert-mode completion menu and your existing `CmdlineChanged` call to `wildtrigger()`. [colon.lua](colon.lua) routes popup events to Noice only during a `:` command. The menu opens as you type, so you can use Tab to choose a match.

This workaround uses experimental `vim.ui_attach()` and [Noice's internal popup handlers](https://github.com/folke/noice.nvim/blob/v4.10.0/lua/noice/ui/popupmenu/init.lua). The tested combination is Neovim 0.13.0, Noice v4.10.0 and nui.nvim 0.4.0. Recheck after upgrades.

**Before you try this:** A [user reported](https://github.com/folke/noice.nvim/discussions/1246#discussioncomment-20440928) terminal flicker when opening and closing the prompt, cursor jumps with smooth movement in Neovide, and a scrollbar that stayed visible as the list shrank. The embedded UI check below doesn't cover those effects. If you see them, remove the `require("colon_menu")` line, restore your previous Noice options and restart Neovim. Keep any completion hook you already had.

## Add it to your configuration

1. Save `colon.lua` as `lua/colon_menu.lua` in your Neovim config directory.
2. Merge these options into your existing Noice setup, then load the module once. If your plugin manager calls setup, keep that single setup call.
3. Keep your automatic completion hook. Disable any competing command-line completion provider, including Blink's `cmdline.enabled` if applicable. The example works without Blink.

```lua
require("noice").setup({
  cmdline = { enabled = true, view = "cmdline_popup" },
  popupmenu = { enabled = false, backend = "nui" },
})
require("colon_menu")
```

The global popup setting stays off. The module subscribes to `ext_popupmenu` on `CmdlineEnter` for `:` and detaches its own namespace on `CmdlineLeave`. Neovim still handles matching, selection and execution. Search prompts are outside this example. The module steps aside if Noice is disabled or a connected UI already handles the prompt or popup.

For a clean test setup without an existing trigger, add the following lines based on `:help cmdline-autocompletion`. If you already have that trigger, avoid registering it twice.

```lua
vim.o.wildmode = "noselect:lastused,full"
vim.opt.wildoptions:append("pum")
vim.api.nvim_create_autocmd("CmdlineChanged", {
  pattern = ":",
  callback = function() vim.fn.wildtrigger() end,
})
```

## Check both menus

In a scratch session define two commands.

```vim
:command TesterOne let g:picked = 1
:command TesterTwo let g:picked = 2
```

Type `:Tester` and pause before pressing Tab. Look for two rows directly below the floating prompt. Use Tab to select `TesterOne`, press Enter and check `:echo g:picked`. Repeat with the second item and expect `2`. Try Escape with the list open.

Enter `WordOne WordTwo` in a scratch buffer. On the next line, type `Word` in Insert mode and press Ctrl-N. Select a candidate and press Ctrl-Y. It should insert the complete word using Neovim's ordinary popup menu.

A scripted 100 × 30 Neovim UI check with the default Noice prompt placed the prompt on row 15 and the two suggestions on rows 16 and 17. With only `popupmenu.enabled = false`, the same automatic trigger had no floating list. The check executed both commands, inserted both words and verified that Escape left no menu behind. This was an embedded UI check, with no other completion provider loaded.

To undo, remove the module call and restore your previous plugin options, then restart Neovim.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
