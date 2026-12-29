# Toggle picked and highlighted commands in fish history

In the fzf 0.77.0 Ctrl-R widget, Alt-1 can hide the selected commands while the highlighted command fills the whole preview area. Alt-2 toggles that highlighted command independently. The selection stays intact.

## Try it for one fish session

In a fresh fish session, load the [stock bindings](https://github.com/junegunn/fzf/blob/v0.77.0/shell/key-bindings.fish) if needed, then source the settings once.

```fish
fzf --fish | source
source /path/to/preview.fish
```

The file appends to `FZF_CTRL_R_OPTS` in the current shell. It takes over the preview commands, labels, layout, Alt-1, Alt-2 and the `multi` event. Try it without conflicting settings. For a quick reset, start a fresh shell without sourcing the file. Keep the default field layout and multi-select enabled.

1. Press Ctrl-R and Alt-2. The current history entry fills the preview area.
2. Use Tab to pick a command. Move the cursor to another command with the arrow keys. The picked commands stay on top while the lower pane follows the cursor.
3. Press Alt-1 to give the highlighted entry all the space. Press Alt-1 again to bring back the selected commands.
4. Press Alt-2 to see just the picked entries. Press Enter to return your selection to the editable command line.

Both previews start hidden. Changing the selection brings the picked pane back whenever entries are selected. Clearing the last selection removes it. Alt-1 does nothing without a selection. As with the stock widget, the terminal needs enough room for a split. Alt shortcuts must reach fzf.

## How the switch works

[fzf requires a visible primary pane](https://github.com/junegunn/fzf/blob/v0.77.0/man/man1/fzf.1). The primary label records which command to render. In Cursor mode, the primary reads `{sf3..}`, the highlighted command after the two timestamp fields. In Picked mode it reads the selected commands from `{+sf3..}`. The secondary always reads the highlighted command.

The transform reads the label and the pane dimensions. When both panes are visible and you hide Picked, it hides the secondary, changes the primary label to Cursor and refreshes the primary. No temporary state file is needed. The widget already uses NUL-delimited records. `string split0` reads the placeholder files and passes the text to `fish_indent` for display. This replaces the widget's automatic preview sizing and focus rules with explicit toggles.

## Verify with a disposable history

With fish, fish_indent, fzf and Python 3 on PATH, from this directory run

```sh
python3 -m venv .venv
.venv/bin/python -m pip install pexpect==4.9.0 pyte==0.8.2
.venv/bin/python verify.py
```

The check uses a temporary home, three sample commands and the real Ctrl-R widget in a 140 by 32 pseudo-terminal. It checks rendered pane labels and contents, changes the selection, hides and restores each pane, then reads the resulting command line without executing it. Tested on macOS with fish 4.10.0 and fzf 0.77.0.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
