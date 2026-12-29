# Keep wallpaper colors out of your Lazygit dotfiles

Keep preferences in `lazygit/config.yml`. Let Noctalia write just the palette to `lazygit/themes/noctalia.yml`. Pass only that path to Lazygit with `--override-config-file` (0.68+). Lazygit still finds your usual preferences, and the generated file stays out of the config editor. Thanks to [Stefan Haller](https://github.com/jesseduffield/lazygit/issues/6296#issuecomment-8147975656) for pointing out the flag. There’s no directory scan.

## Stop the write to the tracked file

1. In Noctalia settings, disable the **Lazygit community template**. Its [manifest](https://github.com/noctalia-dev/community-templates/blob/main/lazygit/template.toml) runs a post-hook that copies the rendered colors back into `config.yml`, even through a symlink. Loading a second file alone won't stop that write. Review any existing edits to your tracked file separately.
2. Ignore the generated file in your dotfiles repo. For instance, add `/themes/noctalia.yml` to a `.gitignore` inside its `lazygit/` directory. An ignore rule only helps if the generated file is untracked.
3. Save [the sample palette](lazygit-palette.yml) as `noctalia/templates/lazygit-palette.yml` under `${XDG_CONFIG_HOME:-$HOME/.config}`. To keep all the community template's colors, you can use [its YAML input](https://github.com/noctalia-dev/community-templates/blob/main/lazygit/lazygit.yml) there instead. Leave out the hook.
4. Add [this user template](noctalia.toml) to your Noctalia config, usually `~/.config/noctalia/config.toml`. The [Noctalia 5.8 user template](https://docs.noctalia.dev/noctalia/v5.8.0/theming/app-theming/#user-templates) has just an input and an output. Reapply your theme and check that the output contains real colors under `gui.theme`.

## Load the palette last

Once Noctalia has generated the palette, run this in a Git repository.

```sh
theme="${XDG_CONFIG_HOME:-$HOME/.config}/lazygit/themes/noctalia.yml"
lazygit --override-config-file "$theme"
```

For repeated use, run `sh /path/to/themed.sh` from your project. [The launcher](themed.sh) skips a missing or empty palette on the first run. It leaves an existing `LG_CONFIG_FILE` list alone. Avoid commas in the path, since Lazygit treats them as separators. If another integration already passes its own override files, add the palette to that list instead of passing the flag twice.

The [override loads last](https://github.com/jesseduffield/lazygit/blob/v0.69.0/pkg/config/app_config.go#L1125-L1142), even after a repository's settings. Keep only the theme keys you want to override in the palette.

Change the wallpaper again, then reopen Lazygit. The active border should follow the new primary color. Check `git diff -- path/to/lazygit/config.yml` in your dotfiles repo against the previous diff. The palette change should leave the tracked file alone. If a color looks unchanged, check for a more specific `gui.darkTheme` or `gui.lightTheme` setting.

I checked Lazygit 0.69.0 in a terminal with two simulated palette outputs, including a repeated launch, a missing palette and a pre-existing file list. The edit menu listed both user files and omitted the palette. The border changed, the base options color stayed in effect and the tracked files stayed byte-for-byte identical. The Noctalia desktop steps follow the linked documentation. I didn't run a Noctalia desktop session.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
