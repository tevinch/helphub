# Open a terminal app in a new tab of an existing Zellij session

Suppose the Zellij window you want to use is already displaying a session named `work`. Run this in an ordinary shell outside that window. Replace the file path with one of your own.

```sh
zellij --session work action new-tab --name Notes -- less "/path/to/meeting notes.txt"
```

The `Notes` tab opens in `work`, and `less` displays the file. The existing tabs stay open. Inside the target session, the shorter `zellij action new-tab -- less "/path/to/meeting notes.txt"` works. To find the name for an outside launcher, run `zellij list-sessions`. Pick a running session displayed in the window you want to use.

## Launch from a Linux desktop entry

Copy [read-notes.desktop](./read-notes.desktop) to `~/.local/share/applications/`. Edit the `Exec` line first. Replace `work` with your session name and the quoted path with an absolute path to an existing file. If the desktop menu cannot find `zellij`, use its absolute path from `command -v zellij`.

```desktop
[Desktop Entry]
Type=Application
Name=Read notes in Zellij
Terminal=false
Exec=zellij --session work action new-tab --name Notes -- less "/path/to/meeting notes.txt"
```

Choose **Read notes in Zellij** in your applications menu. `Terminal=false` lets the launcher send the request straight to Zellij. To use another app, replace `less` and its arguments after `--`. This entry targets one named, running session. Launching it again opens another tab there.

## Verification

With Zellij 0.46.1, a shell invocation and a desktop-entry launch through dex 0.10.1 opened two different files with spaces in their paths. Each new tab displayed the expected file contents. The session retained its original tab and both new tabs. The check exercised the desktop-entry launcher on macOS.

[Zellij's new-tab action](https://zellij.dev/documentation/cli-actions#new-tab) · [Desktop entry Exec syntax](https://specifications.freedesktop.org/desktop-entry-spec/latest/exec-variables.html)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
