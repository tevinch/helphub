"""Drive the real picker in a disposable Git repository."""
import os
import subprocess
import tempfile
from pathlib import Path

import pexpect

source = Path("fshow.xsh").read_text()
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    env = dict(
        PATH=os.environ["PATH"], HOME=directory, TERM="xterm-256color",
        LANG="en_US.UTF-8", GIT_CONFIG_NOSYSTEM="1", GIT_PAGER="cat",
        XONSH_HISTORY_BACKEND="dummy", LESS="original",
    )
    for role in ("AUTHOR", "COMMITTER"):
        for field in ("NAME", "EMAIL"):
            key = f"GIT_{role}_{field}"
            env[key] = os.environ.get(key) or subprocess.check_output(
                ["git", "config", "user." + field.lower()], text=True
            ).strip()

    def git(*args):
        return subprocess.check_output(["git", *args], cwd=root, env=env).strip()

    git("init", "-q")
    for name, content, subject in [
        ("sample notes", "earlier change", "Earlier"),
        ("sample notes", "latest change", "Latest deadbee"),
        ("unrelated", "unrelated change", "Outside"),
    ]:
        (root / name).write_text(content + "\n")
        git("add", "--", name)
        git("commit", "-qm", subject)

    commits = git("log", "--format=%H", "--", "sample notes").decode().splitlines()
    assert len(commits) == 2
    (root / "test.xsh").write_text(source + """
fshow -- "sample notes"
assert $LESS == "original"
print("Picker finished")
""")

    child = pexpect.spawn(
        "xonsh", ["--no-rc", "test.xsh"], cwd=root, env=env,
        dimensions=(26, 120), encoding="utf-8", timeout=10,
    )
    try:
        child.expect("Latest deadbee")
        child.expect("Earlier")
        child.expect_exact("2/2 -S")
        child.send("\x13")
        child.expect_exact("2/2 +S")
        child.send("\x13")
        child.expect_exact("2/2 -S")
        child.send("\r")
        child.expect_exact(commits[0])
        child.expect_exact("latest change")
        child.expect("Latest deadbee")
        child.send("\x1b[B")
        child.send("\r")
        child.expect_exact(commits[1])
        child.expect_exact("earlier change")
        child.expect("Earlier")
        child.send("\x1b")
        child.expect("Picker finished")
        child.expect(pexpect.EOF)
    finally:
        child.close(force=True)
    assert child.exitstatus == 0
    print("Two commits opened from one filtered history. LESS restored.")
