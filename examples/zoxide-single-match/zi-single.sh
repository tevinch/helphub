# Source after zoxide init in Bash or zsh (default command name: z).
function zi() {
    if [ "${_ZO_FZF_OPTS+x}" = x ]; then
        _ZO_FZF_OPTS="${_ZO_FZF_OPTS} --select-1 --exit-0" __zoxide_zi "$@"
    else
        FZF_DEFAULT_OPTS="${FZF_DEFAULT_OPTS-} --select-1 --exit-0" __zoxide_zi "$@"
    fi
}
