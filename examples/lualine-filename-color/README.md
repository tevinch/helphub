# Color the filename inside a full lualine path

Keep the directory in the section's normal color. The filename is pale when saved and orange when modified. The normal lualine markers follow it, including `[+]`, `[-]` and `[New]`.

Copy [filename_color.lua](filename_color.lua) to `lua/filename_color.lua` under your Neovim configuration directory. In your existing lualine configuration, replace the old filename component with `require('filename_color')`. Keep `sections` beside `options` in the table passed to `setup`, or in your plugin spec's `opts` table.

```lua
sections = {
  lualine_c = {
    'fileformat', { 'filetype', icon_only = false }, 'encoding',
    require('filename_color'), 'searchcount',
  },
},
```

The component uses lualine's `filename` with `path = 3` for a home-relative full path and `shorting_target = 0` to keep directory names in full. Its formatter receives lualine's statusline text, including escaped percent signs and any file status markers. It wraps just the basename in a foreground highlight and restores the section highlight before the markers. Adjust the two hex colors in the file to match your theme. An unnamed buffer keeps the default section color.

## Check the result

Edit a file in a nested directory, change one line, and save. Only the filename changes color. The modified marker appears and clears when the write finishes.

The included headless check reads Neovim's rendered statusline and highlight positions. From this directory, pass the path to your installed lualine checkout:

```sh
nvim --headless -u NONE -i NONE -l check.lua /absolute/path/to/lualine.nvim
```

Checked on macOS with Neovim 0.12.7 and [lualine 221ce6b](https://github.com/nvim-lualine/lualine.nvim/tree/221ce6b2d999187044529f49da6554a92f740a96). It covers an existing file before and after editing and saving, read-only and new files, literal percent signs, and the next component's color. The formatter uses the component highlight methods in this revision. [Filename component](https://github.com/nvim-lualine/lualine.nvim/blob/221ce6b2d999187044529f49da6554a92f740a96/lua/lualine/components/filename.lua) · [Highlight methods](https://github.com/nvim-lualine/lualine.nvim/blob/221ce6b2d999187044529f49da6554a92f740a96/lua/lualine/component.lua)

## Optional coffee

The example is free to use. If it saves you time, a coffee is entirely optional:

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
