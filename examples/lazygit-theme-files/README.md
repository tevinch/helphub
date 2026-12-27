# Keep wallpaper colors out of your Lazygit dotfiles

Keep preferences in `lazygit/config.yml`. Let Noctalia write just the palette to `lazygit/themes/noctalia.yml` and have Lazygit [read the two files in order](https://github.com/jesseduffield/lazygit/blob/v0.69.0/docs/Config.md#overriding-default-config-file-location). This uses one known path. There’s no directory scan.

## Stop the write to the tracked file

1. In Noctalia settings, disable the **Lazygit community template**. Its [manifest](https://github.com/noctalia-dev/community-templates/blob/main/lazygit/template.toml) runs a post-hook that copies the rendered colors back into `config.yml`, even through a symlink. Loading a second file alone won't stop that write. Review any existing edits to your tracked file separately.
2. Ignore the generated file in your dotfiles repo. For instance, add `/themes/noctalia.yml` to a `.gitignore` inside its `lazygit/` directory. An ignore rule only helps if the generated file is untracked.
3. Save [the sample palette](lazygit-palette.yml) as `noctalia/templates/lazygit-palette.yml` under `${XDG_CONFIG_HOME:-$HOME/.config}`. To keep all the community template's colors, you can use [its YAML input](https://github.com/noctalia-dev/community-templates/blob/main/lazygit/lazygit.yml) there instead. Leave out the hook.
4. Add [this user template](noctalia.toml) to your Noctalia config, usually `~/.config/noctalia/config.toml`. The [Noctalia 5.8 user template](https://docs.noctalia.dev/noctalia/v5.8.0/theming/app-theming/#user-templates) has just an input and an output. Reapply your theme and check that the output contains real colors under `gui.theme`.

## Load the palette last

On a standard Linux setup, wait until both files exist. Then run this in a Git repository.

```sh
dir="${XDG_CONFIG_HOME:-$HOME/.config}/lazygit"
LG_CONFIG_FILE="$dir/config.yml,$dir/themes/noctalia.yml" lazygit
```

For repeated use, run `sh /path/to/themed.sh` from your project. [The launcher](themed.sh) appends the palette to an existing `LG_CONFIG_FILE` list if you have one. When the palette is absent or empty it starts Lazygit as usual. This matters because an explicitly listed missing file causes a startup error. Use paths without commas and adapt the base path if your main config lives elsewhere.

Change the wallpaper again, then reopen Lazygit. The active border should follow the new primary color. Check `git diff -- path/to/lazygit/config.yml` in your dotfiles repo against the previous diff. The palette change should leave the tracked file alone. If a color looks unchanged, check for a more specific `gui.darkTheme` or `gui.lightTheme` setting.

I checked Lazygit 0.69.0 in a terminal with two simulated palette outputs, including a repeated launch, a missing palette and a pre-existing file list. The border changed, the base options color stayed in effect and the tracked files stayed byte-for-byte identical. The Noctalia desktop steps follow the linked documentation. I didn't run a Noctalia desktop session.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
