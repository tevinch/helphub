# Source this in Bash or Zsh with Zellij's default session serialization.
zellij() {
    if [ "$#" -eq 0 ]; then
        command zellij options --session-serialization false
    else
        command zellij "$@"
    fi
}
