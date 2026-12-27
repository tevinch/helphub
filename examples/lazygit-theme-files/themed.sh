#!/bin/sh
set -eu

dir=${XDG_CONFIG_HOME:-"$HOME/.config"}/lazygit
theme=$dir/themes/noctalia.yml

if [ -s "$theme" ]; then
    LG_CONFIG_FILE="${LG_CONFIG_FILE:-$dir/config.yml},$theme"
    export LG_CONFIG_FILE
fi
exec lazygit "$@"
