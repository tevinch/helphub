# Count Clang locations in Neovim quickfix

A Clang error and its declaration note can occupy eight lines. Only two lines begin with a location. For a direct Clang invocation, try this in the C buffer where you run `:make`.

```vim
:let &l:errorformat = '%A%f:%l:%c:%m,%C%m'
:make
```

With the sample below, the message starts at `(1 of 2)`. Press `]q` for the declaration in the header, then `[q` to come back. Use `:copen` to see both entries. Source excerpts, carets and the compiler summary stay in each entry's text.

## Keep your usual parser

For a one-build override, skip the assignment above and load [locations.lua](locations.lua) in your source buffer.

```vim
:luafile /path/to/locations.lua
:MakeLocations
```

This buffer-local command uses your current `makeprg`. It restores the previous local format after the build, even if the jump changes buffers. `:MakeLocations!` behaves like `:make!` and leaves the cursor in place. To enable the command for all C buffers, put the file at `after/ftplugin/c.lua` under your Neovim configuration directory, or add its contents to your existing file.

## Why the count changes

The default parser keeps unmatched lines as invalid entries. With at least one valid entry, `:cnext` skips invalid lines, but the position still counts them. Check custom mappings with `:verbose nmap ]q` and `:verbose nmap [q`.

The [multiline format](https://neovim.io/doc/user/quickfix.html#efm-multi-line) tries patterns in order. `%A` starts an entry at each `file:line:column:message` record, including notes and warnings. `%C%m` folds subsequent nonmatching lines into that entry until the next location. The count is for locations, regardless of severity.

Use this for direct, plain Clang output. Build banners before the first location can still add entries. Unrelated output after a location, including linker messages, can get folded into that entry. Keep your usual compiler parser for mixed logs or tools that emit other formats.

## Run the check

From this directory with Neovim and Clang on PATH, run

```sh
nvim --clean --headless -l verify.lua
```

The script compiles a temporary C file with a misspelled type. The compiler errors are intentional. It checks the original eight entries, both default navigation keys across two builds, the previous list, option restoration and a clean build after correcting the typo. Tested on macOS with Neovim 0.13.0 and Apple Clang 15. Other Clang versions can print different line counts or columns.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
