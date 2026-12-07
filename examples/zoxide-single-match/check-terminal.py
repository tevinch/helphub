"""Verify zi in Bash and zsh using real terminal input and an isolated database."""
import os
import re
import shlex
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

import pexpect

SOURCE = Path(__file__).resolve().with_name("zi-single.sh")
MODE = {"bash": ["--norc", "--noprofile", "-i"], "zsh": ["-f", "-i"]}


class Terminal:
    def __init__(self, shell, env, cwd):
        self.child = pexpect.spawn(shell, MODE[Path(shell).name], cwd=cwd, env=env,
                                   encoding="utf-8", codec_errors="replace", dimensions=(30, 110),
                                   timeout=12)
        self.child.delaybeforesend = 0.03

    def until(self, pattern, timeout=10):
        # A PTY has no terminal emulator to respond to cursor-position queries.
        # Send a standard report so fzf can draw its height-limited picker.
        end = time.monotonic() + timeout
        output = ""
        while True:
            remaining = end - time.monotonic()
            if remaining <= 0:
                raise AssertionError(f"timed out waiting for {pattern!r}: {output[-1300:]!r}")
            try:
                output += self.child.read_nonblocking(16384, timeout=min(.2, remaining))
            except pexpect.TIMEOUT:
                continue
            if "\x1b[6n" in output:
                output = output.replace("\x1b[6n", "")
                self.child.send("\x1b[12;1R")
            match = re.search(pattern, output)
            if match:
                return match

    def send(self, command):
        self.child.sendline(command)

    def result(self, expected, success=True):
        match = self.until(r'RESULT\|([0-9]+)\|([^|\r\n]+)\|')
        assert (int(match[1]) == 0) == success, match.groups()
        assert Path(match[2]).resolve() == expected.resolve(), (match[2], expected)
        return int(match[1])

    def close(self):
        self.child.close(force=True)


def check(shell_name, root, mode):
    zoxide = shutil.which("zoxide")
    shell = shutil.which(shell_name)
    assert zoxide and shutil.which("fzf") and shell, "zoxide, fzf, Bash and zsh must be on PATH"
    db = root / "db"
    db.mkdir()
    start = root / "start"
    one = root / "only place"
    choices = [root / "shared alpha", root / "shared bravo"]
    for path in [start, one, *choices]:
        path.mkdir()
    env = {"PATH": os.environ["PATH"], "TERM": "xterm-256color", "LC_ALL": "C",
           "_ZO_DATA_DIR": str(db), "_ZO_EXCLUDE_DIRS": "", "_ZO_ECHO": "0",
           "HISTFILE": os.devnull, "ZDOTDIR": str(root), "INPUTRC": os.devnull}
    prompt = None
    if mode == "global":
        prompt = "GlobalPicker"
        env["FZF_DEFAULT_OPTS"] = "--prompt=GlobalPicker"
    elif mode == "specific":
        prompt = "LocalPicker"
        env["FZF_DEFAULT_OPTS"] = "--prompt=WrongPicker"
        env["_ZO_FZF_OPTS"] = "--prompt=LocalPicker --layout=reverse"
    elif mode == "empty":
        env["_ZO_FZF_OPTS"] = ""
    for path in [one, *choices]:
        subprocess.run([zoxide, "add", str(path)], env=env, check=True)
    listed = subprocess.check_output([zoxide, "query", "--list", "shared"], env=env, text=True).splitlines()
    assert len(listed) == 2 and set(map(Path, listed)) == set(choices)
    second = Path(listed[1])

    terminal = Terminal(shell, env, str(start))
    try:
        setup = root / "init.sh"
        setup.write_text(f'eval "$(zoxide init {shell_name} --hook none)"\n'
                         'report() { printf "\\nRESULT|%s|%s|\\n" "$1" "$PWD"; }\n'
                         "printf '\\n%s%s\\n' SET UP\n")
        terminal.send("source " + shlex.quote(str(setup)))
        terminal.until("SETUP")
        if mode == "default":
            terminal.send('zi only; report "$?"')
            terminal.until("only place")
            terminal.child.send("\x1b")
            terminal.result(start, success=False)
            terminal.send('FZF_DEFAULT_OPTS="${FZF_DEFAULT_OPTS-} --select-1" zi only; report "$?"')
            terminal.result(one)
            terminal.send("cd " + shlex.quote(str(start)) + '; report "$?"')
            terminal.result(start)
        terminal.send("source " + shlex.quote(str(SOURCE)) + '; report "$?"')
        terminal.result(start)
        terminal.send('zi "only place"; report "$?"')
        terminal.result(one)  # No acceptance key was sent.
        terminal.send('zi nowhere-matches; report "$?"')
        terminal.result(one, success=False)
        terminal.send('zi shared; report "$?"')
        terminal.until(prompt or "shared (?:alpha|bravo)")
        terminal.child.send("\x1b")
        terminal.result(one, success=False)
        terminal.send('zi shared; report "$?"')
        terminal.until(prompt or "shared (?:alpha|bravo)")
        # Both choices are present; refine to the second in zoxide ranking.
        terminal.child.send(second.name.split()[-1] + "$")
        terminal.until(r"1/2")
        terminal.child.send("\r")
        terminal.result(second)
        for name in ["_ZO_FZF_OPTS", "FZF_DEFAULT_OPTS"]:
            original = "x" + env[name] if name in env else ""
            command = f'printf "\\nENV|%s%s|\\n" "${{{name}+x}}" "${{{name}-}}"'
            terminal.send(command)
            matched = terminal.until(r'\r?\nENV\|([^|\r\n]*)\|')
            assert matched[1] == original, (name, matched[1], original)
        print(f"{shell_name} / {mode}: one auto-selected, second choice selected, cancel and no-match retained PWD; settings restored", flush=True)
    finally:
        terminal.close()


if __name__ == "__main__":
    for name in MODE:
        for form in ("default", "global", "specific", "empty"):
            with tempfile.TemporaryDirectory(prefix="directory picker ") as temporary:
                check(name, Path(temporary).resolve(), form)
