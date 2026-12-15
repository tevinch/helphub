"""Exercise the wrapper and read the child process's argv."""

import json
import os
from pathlib import Path
import subprocess
import sys
import unittest


from normalize import for_dash

SCRIPT = Path(__file__).with_name("forward.py")


class ForwardTests(unittest.TestCase):
    def test_arguments_received_by_child(self):
        for args, expected in [
            ([], "--features"),
            (["--flag", "whee"], "whee"),
            (["--flag", "-qfeatures"], "-qfeatures"),
            (["--flag", "--help"], "--help"),
            (["--flag", "--"], "--"),
            (["--flag", "--label=a b"], "--label=a b"),
            (["--flag", "--flag"], "--flag"),
            (["--flag", "-a", "--flag", "-b"], "-b"),
            (["--flag", ""], ""),
            (["--flag=-qfeatures"], "-qfeatures"),
            (["--flag=--features"], "--features"),
            (["--flag=--help"], "--help"),
            (["--flag=--"], "--"),
            (["--flag=--label=a b"], "--label=a b"),
        ]:
            with self.subTest(args=args):
                result = subprocess.run(
                    [sys.executable, SCRIPT, *args],
                    env={k: v for k, v in os.environ.items() if k.lower() != "flag"},
                    capture_output=True,
                    text=True,
                    check=True,
                )
                self.assertEqual(json.loads(result.stdout), [expected])

    def test_wrapper_boundary(self):
        self.assertEqual(for_dash(["--", "--flag", "-q"]), ["--", "--flag", "-q"])
        self.assertEqual(for_dash(["--flag"]), ["--flag"])
        self.assertEqual(for_dash(["--flag=--other"]), ["--flag=--other"])
        missing = subprocess.run(
            [sys.executable, SCRIPT, "--flag"], capture_output=True, text=True
        )
        self.assertEqual(missing.returncode, 2)
        self.assertFalse(missing.stdout)
        self.assertIn("expected one argument", missing.stderr)
        help_text = subprocess.check_output([sys.executable, SCRIPT, "--help"], text=True)
        self.assertIn("--flag", help_text)
        inherited = subprocess.check_output(
            [sys.executable, SCRIPT], env={**os.environ, "FLAG": "-v"}, text=True
        )
        self.assertEqual(json.loads(inherited), ["-v"])


if __name__ == "__main__":
    unittest.main()
