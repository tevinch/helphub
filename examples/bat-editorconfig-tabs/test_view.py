"""Exercise the displayed columns with a real bat process on a pseudoterminal."""
import errno
import os
from pathlib import Path
import pty
import subprocess
import sys
import tempfile
import unittest

VIEW = Path(__file__).with_name("view.py")
SOURCE = b"a\tb\n  b\n"


class TabDisplay(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        root = Path(scratch.name)
        self.project = root / "project"
        self.project.mkdir()
        (root / ".editorconfig").write_text("[*]\nindent_size = 9\n")
        (self.project / ".editorconfig").write_text(
            "root = true\n[*.txt]\nindent_size = 2\n"
        )
        config = root / "bat.conf"
        config.write_text("--tabs=4\n--style=plain\n--color=never\n--paging=never\n")
        self.env = {k: v for k, v in os.environ.items() if not k.startswith("BAT_")}
        self.env.update(BAT_CONFIG_PATH=str(config), TERM="xterm-256color", BAT_THEME="dark")

    def source(self, relative):
        file = self.project / relative
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(SOURCE)
        return file

    def display(self, args):
        master, slave = pty.openpty()
        try:
            process = subprocess.Popen(args, stdout=slave, stderr=subprocess.PIPE, env=self.env)
        finally:
            os.close(slave)
        data = bytearray()
        try:
            while True:
                try:
                    chunk = os.read(master, 4096)
                except OSError as exc:
                    if exc.errno != errno.EIO:
                        raise
                    break
                if not chunk:
                    break
                data.extend(chunk)
        finally:
            os.close(master)
        _, err = process.communicate()
        self.assertEqual(process.returncode, 0, err.decode())
        return bytes(data).replace(b"\r\n", b"\n")

    def view(self, path, *options):
        out = self.display([sys.executable, str(VIEW), *options, "--", str(path)])
        self.assertEqual(path.read_bytes(), SOURCE)
        return out

    def test_mixed_indentation_aligns_and_fallback_is_native(self):
        file = self.source("space path.txt")
        native = self.display(["bat", "--", str(file)])
        self.assertEqual(native, b"a   b\n  b\n")
        self.assertEqual(self.view(file), b"a b\n  b\n")
        self.assertEqual(self.view(file, "--no-editorconfig"), native)
        self.assertEqual(self.view(self.source("other.md")), native)

    def test_nearest_rule_and_explicit_tab_width(self):
        file = self.source("child/note.txt")
        (file.parent / ".editorconfig").write_text("[*.txt]\nindent_size = 3\n")
        self.assertEqual(self.view(file), b"a  b\n  b\n")
        (file.parent / ".editorconfig").write_text("[*.txt]\nindent_size = tab\ntab_width = 6\n")
        self.assertEqual(self.view(file), b"a     b\n  b\n")

    def test_tab_width_overrides_space_indent_size(self):
        file = self.source("note.txt")
        (self.project / ".editorconfig").write_text(
            "root = true\n[*.txt]\nindent_size = 2\ntab_width = 7\n"
        )
        self.assertEqual(self.view(file), b"a      b\n  b\n")

    def test_cli_override_and_raw_tabs(self):
        file = self.source("note.txt")
        self.assertEqual(self.view(file, "--tabs=5"), b"a    b\n  b\n")
        self.assertEqual(self.view(file, "--tabs", "0"), SOURCE)


if __name__ == "__main__":
    unittest.main()
