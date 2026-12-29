"""Run the selector with a real bat installation and isolated test settings."""

import os
import subprocess
import tempfile
import unittest
from pathlib import Path

SOURCE = Path("compose.yaml").read_text(encoding="utf-8")
WEB = """web:
  image: "web:3" # pinned
  # Kept in source order
  environment:
    REGION: ${REGION}
    DEBUG: false
    EMPTY: null
  ports:
    - target: 8080
      published: "9000"
    - target: 8081
      published: "9001"
"""


class Selection(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.file = Path(folder.name) / "site settings.yaml"
        self.config = self.file.with_suffix(".conf")
        self.config.write_text("--color=never\n--style=plain\n--paging=never\n")
        self.env = {k: v for k, v in os.environ.items() if not k.startswith("BAT_")}
        self.env.update(BAT_CONFIG_PATH=str(self.config), REGION="should-not-expand")

    def select(self, key, source=SOURCE, *, fail=False):
        self.file.write_text(source, encoding="utf-8")
        result = subprocess.run(
            ["ruby", "bat-key.rb", "--key", key, str(self.file)],
            capture_output=True, env=self.env, text=True, encoding="utf-8",
        )
        self.assertEqual(self.file.read_bytes(), source.encode())
        if fail:
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(result.stdout, "")
        else:
            self.assertEqual(result.returncode, 0, result.stderr)
        return result.stdout

    def test_whole_service(self):
        self.assertEqual(self.select("services.web"), WEB)
        self.assertEqual(self.select("services.worker"), "worker:\n  image: worker:1\n")
        self.assertEqual(self.select("services.web"), WEB)

    def test_sequence(self):
        self.assertEqual(self.select("services.web.ports.1"), 'target: 8081\npublished: "9001"\n')
        self.assertEqual(self.select("services.web.ports.0.target"), "target: 8080\n")

    def test_present_values_and_flow(self):
        self.assertEqual(self.select("services.web.environment.EMPTY"), "EMPTY: null\n")
        self.assertEqual(self.select("services.web.environment.DEBUG"), "DEBUG: false\n")
        self.assertEqual(self.select("a.b", "a: {b: 'été', c: 4}"), "b: 'été'\n")
        self.assertEqual(self.select("a.b", "a:\n  b: |\n    hello\n  c: 4"), "b: |\n  hello\n")

    def test_errors(self):
        for key in ["services.missing", "services..web", "services.web.ports.2", "services.web.image.a"]:
            self.select(key, fail=True)
        for text in ["x: [", "x: 1\nx: 2\n", "x: 1\n---\nx: 2\n"]:
            self.select("x", text, fail=True)

    def test_bat_rendering(self):
        self.config.write_text("--style=plain\n--color=always\n--paging=never\n")
        rendered = subprocess.check_output(
            ["bat", "--language=yaml", "-"], input=WEB, text=True, env=self.env
        )
        self.assertIn("\x1b[", rendered)
        self.assertEqual(self.select("services.web"), rendered)


if __name__ == "__main__":
    unittest.main()
