# Complete thmtools environments with VimTeX

After `\declaretheorem[name=Theorem]{mytheorem}`, type `\begin{myth` and press **Ctrl-X Ctrl-O** in Insert mode. Pick `mytheorem`. The same name is available after `\end{myth`.

**Try native completion first.** VimTeX [added theorem completion](https://github.com/lervag/vimtex/commit/32ddf0ee8b13407c2e668ce0103104b3462b3513) after the 2.18 release. On a checkout containing that change, open [sample.tex](sample.tex) without sourcing the wrapper and try the keys above. On [fe5f36b](https://github.com/lervag/vimtex/commit/fe5f36bf024b12388c70b1027a75568d3b763146) with Neovim 0.13.0, all three names and the closing environment completed. Try it on a fresh line. In a second check, repeating completion with a closing brace already present produced an extra `}`.

## For VimTeX 2.18

The small [Vimscript file](thmtools.vim) passes completion to VimTeX first, then adds environment names from the saved preamble. It uses the name inside braces, so `name=Theorem` can change the printed heading without changing what you type.

## Try it with a document

1. Save [thmtools.vim](thmtools.vim) and [sample.tex](sample.tex) in the same directory. Start Neovim there with VimTeX enabled.
2. Run `:source thmtools.vim`, then `:edit sample.tex`. Check that `:setlocal omnifunc?` shows `ThmtoolsOmni`.
3. On the blank line before `\end{document}`, try `\begin{mycor` and press **Ctrl-X Ctrl-O**. Choose `mycorollary`. If your VimTeX settings leave the closing brace to you, type `}`. On the next line, try `\end{myco` the same way.
4. Change the declaration in the preamble, save it and try completion again. The script uses VimTeX’s file parser, so allow for the file timestamp to change between saves.

To keep it, source the script from your editor configuration before opening TeX files. Remove that line and restart to undo. If another plugin owns `omnifunc` or VimTeX completion is disabled, the script leaves the setting alone.

## Scope and checks

Use a literal `\declaretheorem` at the start of a line, with optional indentation. The script handles ordinary bracketed options across lines, comma-separated names and saved preamble files brought in through `\input`. It does not expand macros, evaluate TeX conditionals or parse nested square brackets. The completion menu is the only thing it changes.

The [test](test.vim) uses Neovim’s Insert-mode completion keys on temporary files. It checks the original behavior, theorem, definition and corollary names, native environments, an existing brace, case settings, disabled completion, a changed input file and switching documents. Tested with VimTeX 2.18 and Neovim 0.13.0.

```sh
VIMTEX=/path/to/vimtex nvim --headless -n -u NONE -i NONE -S test.vim
```

[VimTeX’s built-in environment completion](https://github.com/lervag/vimtex/blob/v2.18/doc/vimtex.txt#L4563-L4576) · [VimTeX completion settings](https://github.com/lervag/vimtex/blob/v2.18/doc/vimtex.txt#L1350-L1371)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
