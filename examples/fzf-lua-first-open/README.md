# Match the first FzfLua picker to the editor

In a lazy.nvim plugin spec, add `cmd = "FzfLua"` alongside your existing `keys` so either the command or the first keypress can load the plugin. Add the two color settings inside the existing `opts` table. Keep your other options, including the built-in previewer's image extensions.

```lua
return {
  "ibhagwan/fzf-lua",
  cmd = "FzfLua",
  keys = {
    { "<leader>ff", "<cmd>FzfLua files<cr>", desc = "Find Files" },
  },
  opts = {
    fzf_colors = {
      true,
      bg = { "bg", "Normal" },
      gutter = { "bg", "Normal" },
    },
    hls = {
      normal = "Normal",
      preview_normal = "Normal",
    },
  },
}
```

The results list is drawn by fzf. Its `bg` and `gutter` take the background of Neovim's `Normal` highlight. The built-in preview is a separate Neovim window. Its `preview_normal` setting gives it the same background. Borders, match highlights and the selected row can retain their own colors. With a transparent `Normal` background there is no explicit RGB value to inherit.

To try it with TokyoNight Storm, start a fresh session in the [fixtures](fixtures) directory. Run `:FzfLua files` before using a picker key. Type `alpha`, check that the preview reads “alpha source text” and press Enter to open the file. Use your Files mapping to find and open `beta.txt` in the same way.

With Neovim 0.13.0, fzf 0.75.0, lazy.nvim 11.17.5, TokyoNight 4.14.1 and fzf-lua revision `ab9617d`, the results background and both file previews used Storm’s editor background, `#24283b`. With the key-only spec and no color options, the command was absent before the first keypress, and the built-in preview used `#1f2335`.

See the [fzf-lua highlight settings](https://github.com/ibhagwan/fzf-lua#highlights) and [lazy.nvim loading triggers](https://lazy.folke.io/spec/lazy_loading).

## Match the picker borders and the area behind it

If the list and preview match the editor but the band directly around either pane still has a different color, add `border = "Normal"` and `preview_border = "Normal"` to the existing `opts.hls` table. Both border characters will use the editor’s normal foreground and background.

The dim area outside the entire picker is a separate window. To keep your editor at its normal brightness, set `backdrop = false` inside `opts.winopts`. Leave the backdrop enabled if you prefer dimming. With TokyoNight Storm and the preview below the list, the two border backgrounds changed from `#1f2335` to `#24283b`. Turning off the backdrop removed just the dimming window. The command and the mapping both continued to open files.

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
