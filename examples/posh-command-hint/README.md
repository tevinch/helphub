# Show a command hint after Enter in an Oh My Posh console

If you already have a helper called `gs`, typing `git status` can print a reminder before Git runs. The original command still executes.

```text
git status => gs
On branch main
```

In PowerShell ConsoleHost, the host calls `PSConsoleHostReadLine` to get each command. [command-hint.ps1](./command-hint.ps1) delegates input to PSReadLine first. At that point Oh My Posh has handled Enter and drawn the transient prompt. The example parses the accepted line, writes the hint to the host, and returns the original string to the console for execution.

## Try it

1. Save `command-hint.ps1` beside your PowerShell console profile. `$PROFILE` prints the profile path.
2. Below your existing Oh My Posh initialization in that profile, add this line:

   ```powershell
   . (Join-Path (Split-Path -Parent $PROFILE) 'command-hint.ps1')
   ```

3. Open a new interactive PowerShell terminal in a Git repository. Enter `git status` and then `git status --short`. The first command produces the hint, and each command produces its own Git output. `(Get-PSReadLineKeyHandler -Chord Enter).Function` should still report `OhMyPoshEnterKeyHandler`.

Replace the small AST check with your helper's matching logic. The accepted text is in `$line` and the parsed syntax tree is in `$ast`. Send hints through `Write-Host` so they stay off the success output stream. ConsoleHost expects to receive one command string from the reader. The example supplies the hint text. Define any suggested aliases or functions you actually want separately.

The snippet applies to interactive ConsoleHost with PSReadLine, including `pwsh` launched in Windows Terminal. If another module already provides its own `PSConsoleHostReadLine` function, the snippet skips installation. In that case the hint belongs in that existing reader. Separate modules that rebind Enter continue to follow PSReadLine's usual binding behavior.

## Verification

Scripted interactive terminal checks on macOS used PowerShell 7.7.1 and PSReadLine 2.4.5 with Oh My Posh 28.10.0 and 33.4.2. On each version, two submissions of `git status` displayed the transient prompt, then one hint, then Git's branch output. An intervening `git status --short` produced no hint. Git's execution trace confirmed exactly three invocations. A multiline command completed normally and a canceled `git status` produced no hint or Git invocation.

[Oh My Posh transient prompt](https://ohmyposh.dev/docs/configuration/transient) · [PSReadLine's console reader](https://github.com/PowerShell/PSReadLine/blob/v2.4.5/PSReadLine/PSReadLine.psm1) · [PowerShell ConsoleHost input handling](https://github.com/PowerShell/PowerShell/blob/v7.7.1/src/Microsoft.PowerShell.ConsoleHost/host/msh/ConsoleHostUserInterface.cs#L2187-L2229)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
