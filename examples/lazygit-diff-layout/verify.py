"""Drive the real Lazygit display in an isolated terminal and Git repository."""
import json
import os
import shlex
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

import pexpect
import pyte


EXAMPLE = Path(__file__).resolve().parent
COLS, ROWS = 170, 40
F8 = "\x1b[19~"


class Terminal(pyte.Screen):
    def report_device_status(self, mode, **kwargs):
        pass

    def select_graphic_rendition(self, *attrs, **kwargs):
        if not kwargs.get("private"):
            super().select_graphic_rendition(*attrs)


def verify(scratch):
    proof = os.environ.get("LAZYGIT_PROOF_DIR")
    proof = Path(proof).resolve() if proof else None
    if proof:
        proof.mkdir(exist_ok=True)
    env = {k: v for k, v in os.environ.items() if not k.startswith(("GIT_", "LAZYGIT_"))}
    env.update(
        TERM="xterm-256color",
        GIT_CONFIG_GLOBAL=os.devnull,
        GIT_CONFIG_NOSYSTEM="1",
        LC_ALL="en_US.UTF-8",
    )
    repo, sibling, binaries = (scratch / name for name in ("repo with spaces", "linked", "bin"))
    repo.mkdir()
    binaries.mkdir()
    calls = scratch / "renderer.jsonl"

    def git(*args, cwd=repo):
        return subprocess.check_output(["git", *args], cwd=cwd, env=env, text=True).strip()

    git("init", "-q", "-b", "main")
    for filename, marker in (("-alpha space.js", "FIRST"), ("bravo.js", "SECOND")):
        (repo / filename).write_text(f'const label = "{marker}_OLD";\nconsole.log(label);\n')
    git("add", "--", "-alpha space.js", "bravo.js")
    git("-c", "user.name=Example Fixture", "-c", "user.email=fixture@example.invalid",
        "commit", "-q", "-m", "Fixture")
    git("worktree", "add", "-q", "--detach", str(sibling))
    for filename, marker in (("-alpha space.js", "FIRST"), ("bravo.js", "SECOND")):
        (repo / filename).write_text(f'const label = "{marker}_NEW";\nconsole.log(label);\n')
    initial_index = git("ls-files", "--stage")
    initial_status = git("status", "--porcelain")
    initial_bodies = [(repo / f).read_bytes() for f in ("-alpha space.js", "bravo.js")]

    for name in ("difft", "omnidiff"):
        executable = shutil.which(name)
        assert executable, f"{name} must be on PATH"
        relay = binaries / name
        relay.write_text(
            f"#!/usr/bin/env python3\n"
            "import json, os, sys\n"
            f"with open({str(calls)!r}, 'a') as log:\n"
            f"    log.write(json.dumps([{name!r}, *sys.argv[1:]]) + '\\n')\n"
            f"os.execv({executable!r}, [{executable!r}, *sys.argv[1:]])\n"
        )
        relay.chmod(0o700)

    (binaries / "lazygit-diff-layout").symlink_to(EXAMPLE / "lazygit-diff-layout")
    env["PATH"] = str(binaries) + os.pathsep + env["PATH"]
    config = scratch / "config.yml"
    override = scratch / "test.yml"
    recipe = (EXAMPLE / "lazygit.yml").read_text()
    if os.environ.get("LAZYGIT_NEGATIVE_CONTROL") == "1":
        recipe = recipe.replace(
            "lazygit-diff-layout difft {{width}} {{diffContext}} {{colorScheme}}",
            "difft --display=side-by-side-show-both --width={{width}} --",
        ).replace(
            "lazygit-diff-layout omnidiff {{width}} {{diffContext}} {{colorScheme}}",
            "omnidiff --layout=side-by-side --width={{width}} --",
        ).replace("lazygit-diff-layout toggle", "true")
    config.write_text(recipe)
    override.write_text(
        "disableStartupPopups: true\nconfirmOnQuit: false\n"
        "update:\n  method: never\n"
        "git:\n  autoFetch: false\n  autoRefresh: false\n"
        "gui:\n  showRandomTip: false\n  mouseEvents: false\n"
        "  colorScheme: dark\n"
    )
    lazygit = shutil.which("lazygit")
    assert lazygit, "lazygit must be on PATH"
    child = pexpect.spawn(
        lazygit,
        ["--path", str(repo), "--use-config-dir", str(scratch / "lg"),
         "--use-config-file", f"{config},{override}"],
        env=env, encoding="utf-8", codec_errors="replace", dimensions=(ROWS, COLS),
    )
    screen = Terminal(COLS, ROWS)
    stream = pyte.Stream(screen)
    steps = 0

    def n_calls():
        return len(calls.read_text().splitlines()) if calls.is_file() else 0

    def drain():
        try:
            stream.feed(child.read_nonblocking(65536, timeout=0.08))
        except pexpect.TIMEOUT:
            pass

    def observe(name, renderer, option, marker, side, new_call_after=0, allow_other=False):
        nonlocal steps
        steps += 1
        deadline = time.monotonic() + 7
        observed = None
        while time.monotonic() < deadline:
            drain()
            rows = screen.display
            old_rows = [n for n, line in enumerate(rows) if f"{marker}_OLD" in line]
            new_rows = [n for n, line in enumerate(rows) if f"{marker}_NEW" in line]
            expected_calls = calls.read_text().splitlines() if calls.is_file() else []
            actual = [json.loads(line) for line in expected_calls[new_call_after:] if line]
            calls_ok = any(row[0] == renderer and option in row for row in actual)
            file_name = "-alpha space.js" if marker == "FIRST" else "bravo.js"
            other_marker = "SECOND" if marker == "FIRST" else "FIRST"
            renderer_header = (
                f"{file_name} --- JavaScript" if renderer == "difft" else f"before: {file_name}"
            )
            output_ok = any(renderer_header in line for line in rows) and (
                allow_other or not any(f"{other_marker}_OLD" in line for line in rows)
            )
            if (old_rows and new_rows and calls_ok and output_ok
                    and bool(set(old_rows) & set(new_rows)) == side):
                observed = rows
                break
        rows = screen.display
        if proof:
            (proof / f"{steps:02d}-{name}.txt").write_text("\n".join(rows) + "\n")
        assert observed, f"{name}: expected {renderer} {option} and {marker}:\n" + "\n".join(rows)
        print(f"{name}: {renderer} {option}, {marker} is {'two' if side else 'one'}-column")
        return rows

    def step(keys, *expected):
        before = n_calls()
        child.send(keys)
        return observe(*expected, new_call_after=before)

    try:
        child.send("2")
        observe("startup", "difft", "--display=side-by-side-show-both", "FIRST", True, allow_other=True)
        step("j", "select-first-file", "difft", "--display=side-by-side-show-both", "FIRST", True)
        step("|", "cycle-keeps-columns", "omnidiff", "--layout=side-by-side", "FIRST", True)
        step(F8, "toggle-keeps-omni", "omnidiff", "--layout=stacked", "FIRST", False)
        step("|", "cycle-keeps-single", "difft", "--display=inline", "FIRST", False)
        step("j", "select-second-file", "difft", "--display=inline", "SECOND", False)
        step(F8, "second-file-toggle", "difft", "--display=side-by-side-show-both", "SECOND", True)
        step("|", "second-file-cycle", "omnidiff", "--layout=side-by-side", "SECOND", True)
        step(F8, "second-file-toggle-back", "omnidiff", "--layout=stacked", "SECOND", False)
        step("k", "files-still-focused", "omnidiff", "--layout=stacked", "FIRST", False)
        print("Both keys kept the selected file open and the Files panel focused.")
    finally:
        child.close(force=True)
        if proof and calls.is_file():
            shutil.copyfile(calls, proof / "renderer.jsonl")

    def layout_path(root):
        return Path(git("rev-parse", "--absolute-git-dir", cwd=root)) / "lazygit-diff-layout-mode"

    assert layout_path(repo).read_text().strip() == "single"
    assert not layout_path(sibling).exists()
    subprocess.run(["lazygit-diff-layout", "toggle"], cwd=sibling, env=env, check=True)
    assert layout_path(sibling).read_text().strip() == "single"
    subprocess.run(["lazygit-diff-layout", "toggle"], cwd=sibling, env=env, check=True)
    assert layout_path(sibling).read_text().strip() == "side-by-side"
    assert layout_path(repo).read_text().strip() == "single"
    assert initial_index == git("ls-files", "--stage")
    assert initial_status == git("status", "--porcelain")
    assert initial_bodies == [(repo / f).read_bytes() for f in ("-alpha space.js", "bravo.js")]
    print("Linked-worktree preferences stayed separate. Index, status and file bytes matched baseline.")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="lazygit-layout-") as temp:
        verify(Path(temp))
