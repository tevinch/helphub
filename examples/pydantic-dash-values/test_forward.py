"""Exercise the wrapper and read the child process's argv."""

import json
import os
from pathlib import Path
import subprocess
import sys
import unittest


SCRIPT = Path(__file__).with_name("forward.py")


class ForwardTests(unittest.TestCase):
    def test_arguments_received_by_child(self):
        for args, expected in [
            ([], "--features"),
            (["--flag", "whee"], "whee"),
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


if __name__ == "__main__":
    unittest.main()
