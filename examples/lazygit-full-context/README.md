# Toggle between a normal Lazygit diff and the whole file

On [Lazygit 0.69.0](https://github.com/jesseduffield/lazygit/blob/v0.69.0/docs/keybindings/Keybindings_en.md), try `&` in the diff view first. The [built-in toggle](https://github.com/jesseduffield/lazygit/pull/6400) shows the whole file. Press it again to return to the context size you chose with `{` or `}`.

## F8 setup for Lazygit 0.68.0

Press **F8** in the Files panel to widen the diff. Press **F8** again to get back to the context size you picked with `{` or `}`. Both views use Git's normal colored additions and deletions.

## Try it without changing your settings

Download [context.yml](context.yml). In a repository with a modified text file, point Lazygit at that file for this session.

```sh
lazygit --override-config-file /path/to/context.yml
```

This applies the two renderers and the F8 binding over your usual settings for a single run. To keep the behavior in your usual setup, merge the relevant keys into your existing configuration. Avoid duplicating the top-level `git` or `keybinding` sections.

```yaml
git:
  diffRenderers:
    - type: rawGit
      name: Current context
    - type: rawGit
      name: Wide context
      args: ["--unified=1000000"]
keybinding:
  universal:
    cycleDiffRenderers: '<f8>'
```

- The first renderer leaves the current context alone. The second appends a large context argument to the Git command. With two renderers, cycling acts as a toggle.
- If you prefer the default `|` key, leave out the `keybinding` block. If you already have other renderers, keeping them in the list makes the key cycle through those too.
- The limit is one million context lines on either side of a change. Rendering a large diff may be slow. This works for text diffs and uses Git's own coloring, so it won't preserve a separate formatter's layout.
- Lazygit can keep the changed lines in place when it redraws. If the beginning of the file is above the viewport, press `K` to scroll up with the default bindings.

## Check the result

Choose a file with changes away from the ends. Press `}` once and note the visible lines around a change. Press **F8**, scroll to the first and last lines, then press **F8** again. The nearby context should match what you saw after `}`. Repeat after pressing `{` in the normal view.

In a scripted terminal check with Lazygit 0.68.0 and Git 2.39.3 on macOS, a 30-line file had changes on lines 10 and 21. Starting at two lines of context, the sequence above showed three, the whole file, three, two, the whole file, then two. The added and removed lines stayed green and red in both staged and unstaged tests. The working file, index entries and status were unchanged.

See the [custom diff renderer documentation](https://github.com/jesseduffield/lazygit/blob/v0.68.0/docs/Custom_DiffRenderers.md) for the `rawGit` arguments and renderer order.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
