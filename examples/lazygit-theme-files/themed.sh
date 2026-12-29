#!/bin/sh
set -eu

theme=${XDG_CONFIG_HOME:-"$HOME/.config"}/lazygit/themes/noctalia.yml
if [ -s "$theme" ]; then
    exec lazygit --override-config-file "$theme" "$@"
fi
exec lazygit "$@"
