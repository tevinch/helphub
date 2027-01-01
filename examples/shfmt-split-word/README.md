# Keep a long Bash string readable through shfmt

In [this shfmt question](https://github.com/mvdan/sh/issues/1511), two adjacent quoted fragments make one shell word. A backslash followed immediately by a newline disappears before the shell splits arguments. shfmt 3.15.0 can put those fragments back on the same source line.

Move the line breaks between arguments and let `printf` concatenate their values:

```bash
printf '%s%s\n' \
  'export SSL_CERT_DIR=$HOME/.aspnet/dev-certs/trust:' \
  '/etc/pki/tls/certs'
```

Run it as shown to preview the output. To use the original append redirection, place `>>"$HOME/.bashrc"` after the last argument, on the same line, only when you actually want to append. Repeating an append will add duplicate lines.

The first argument ends in the colon that separates the two paths. The two adjacent `%s` placeholders add no space, and `\n` ends the output once. Single quotes keep `$HOME` literal in the generated text. There must be a space **before** each continuation backslash and nothing after it on that line. Add one `%s` for each additional fragment if you use this on another line.

This changes how the source is written. The [formatter settings](https://github.com/mvdan/sh/blob/v3.15.0/cmd/shfmt/shfmt.1.scd) include `-kp` for column padding, which does not retain the original break inside one word in this example.

## Verify without touching your shell configuration

With shfmt 3.15.0 and Bash on PATH, run `bash verify.sh` from this directory. The script sets up a disposable home directory with a space in its name and an existing line. It compares the original output with the formatted version byte for byte, including the literal dollar sign and final newline. It checks that the control collapses to one line, the new form stays on three lines, and another formatting pass changes nothing. Tested with the macOS command line using default indentation and `-i 2`. The VS Code extension and Fedora environment were outside this check.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
