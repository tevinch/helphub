@aliases.register("fshow")
def _fshow(args):
    log = [
        "--no-pager", "log", "--graph", "--color=always",
        "--format=%x1f%H%x1f%C(auto)%h%d %s %C(black)%C(bold)%cr",
        *args,
    ]
    picker = [
        "--ansi", "--no-sort", "--reverse", "--tiebreak=index",
        "--delimiter=\\x1f", "--with-nth=1,3..",
        "--bind=ctrl-s:toggle-sort",
        "--bind=ctrl-m:execute(test -n {2} && git show --color=always {2} --)",
    ]
    with @.env.swap(LESS=""):
        return ![git @(log) | fzf @(picker)]
