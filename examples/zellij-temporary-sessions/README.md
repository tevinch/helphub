# Keep named Zellij sessions and discard scratch layouts

Use `zellij` for a throwaway terminal and `zellij -s cpm` for a project you want to resume. Zellij can disable layout saving for one launch, so the two sessions can run side by side with the same configuration.

Leave [session serialization](https://zellij.dev/documentation/options.html#session_serialization) enabled in your normal configuration. If you have a fixed `session_name` or automatically attach to an existing session, use a fresh session for this check.

## Try it in Bash or Zsh

Read [sessions.sh](sessions.sh), then source it from this directory in each shell where you want this behavior. For regular use, put the function in your shell configuration before any command that starts Zellij.

```sh
. ./sessions.sh
```

The function sends a bare invocation to `command zellij options --session-serialization false`. It passes any command with arguments straight through to Zellij, including `-s cpm`, `attach` and `list-sessions`. Use `command zellij` to bypass the function for one launch.

## Check the result

1. In one terminal, run `zellij`. In a second, run `zellij -s cpm`, choosing an unused name.
2. Add a second tab to each session and rename the project tab to **Development**. Allow at least one [save interval](https://zellij.dev/documentation/options.html#serialization_interval) for the project layout.
3. Save any work and quit both sessions. With the default keys, press **Ctrl+Q** and confirm **Quit**. Detaching leaves the session running.
4. Run `zellij list-sessions`. Of the two new sessions, only `cpm` should be listed as exited and available to resurrect. Run `zellij attach cpm` and look for the **Development** tab.

The choice is made at launch. The function does not monitor later renames. A launcher that calls the binary directly, a session created from the session manager, or an invocation with other arguments such as `zellij -l editor` skips this rule. Existing saved layouts stay in place. Resurrection restores a layout and cannot recover unsaved work.

Checked with Zellij 0.46.1 on macOS in Bash and Zsh. In isolated sessions with a one-second save interval, only the project wrote a layout. Reattaching restored its two tabs, and a second scratch session could be opened and quit without disturbing them.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
