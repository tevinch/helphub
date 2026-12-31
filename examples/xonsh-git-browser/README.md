# Write a multiline Git history picker in Xonsh

Keep the pipeline on one line and give each command its own argument list. The lists use ordinary implicit line joining. Xonsh expands each list with [`@()`](https://xon.sh/tutorial.html), so an option containing spaces stays one argument.

## Try it

In Xonsh with Git and fzf on your path, load [fshow.xsh](fshow.xsh) in a trusted repository. This defines an alias called `fshow` for the current session.

```xsh
source /path/to/fshow.xsh
fshow -n 50
fshow -- "notes from review.md"
```

Type to filter the history. Ctrl-S toggles sorting. Enter runs `git show` for the selected commit. Quit the pager to return to the picker. Esc leaves the picker. Pass ordinary log filters or paths and leave the output format unchanged.

The alias keeps the graph, short hash, decorations, subject and relative date visible. Git also inserts the full object ID between two unit separators (`%x1f`). fzf hides that field with `--with-nth=1,3..` and uses the original second field, `{2}`, for the Enter action. This avoids guessing which seven characters to extract from the displayed text. The action skips graph lines with no ID.

The final call stays short even as the lists grow.

```xsh
with @.env.swap(LESS=""):
    return ![git @(log) | fzf @(picker)]
```

This is a way to lay out the alias with current Xonsh syntax. It doesn't change newline handling or add conditional operators inside `![]`.

## Check the interaction

Run `python3 verify.py` with Xonsh, Git and fzf on PATH, Python’s `pexpect` installed, and Git author and committer details configured. The check creates three local commits in a temporary directory, restricts history to a filename containing a space, toggles sorting twice, opens two diffs in the same picker and checks that `LESS` is restored. The test sets `GIT_PAGER=cat` to read each diff directly.

Tested in a pseudo-terminal on macOS with Xonsh 0.25.0, Python 3.12.4, Git 2.39.3, fzf 0.77.0 and pexpect 4.9. The interactive pager and Linux terminal settings are outside that check.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
