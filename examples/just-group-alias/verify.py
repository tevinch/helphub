"""Exercise the Just example using a disposable copy."""
from pathlib import Path
import os
import shutil
import subprocess
import tempfile
import unittest


EXAMPLE = Path(__file__).resolve().parent
JUST = os.environ.get("JUST_EXAMPLE_BIN", "just")
SOURCE = Path(os.environ.get("JUST_EXAMPLE_SOURCE", EXAMPLE))


class GroupAliasesTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.project = Path(temp.name) / "team's recipes"
        shutil.copytree(SOURCE, self.project)
        self.marker = self.project / "recipe-ran"
        with (self.project / "justfile").open("a") as recipe_file:
            recipe_file.write(
                "\n[group('synology')]\n"
                "listing-probe:\n"
                "    @touch recipe-ran\n"
            )

    def run_just(self, *args):
        return subprocess.run(
            [JUST, *args],
            cwd=self.project,
            capture_output=True,
            text=True,
            check=False,
        )

    def run_listing(self, *args):
        result = self.run_just(*args)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertFalse(self.marker.exists(), "listing ran a recipe")
        return result.stdout

    def test_default_listing_displays_aliases_and_original_entries(self):
        listing = self.run_listing()
        for heading in (
            "[synology]  [alias: nas]",
            "[github-cli]  [alias: gh]",
            "[oh-my-posh]  [alias: omp]",
        ):
            self.assertIn(heading, listing)
        self.assertIn("Print the NAS wake command", listing)
        self.assertIn("[alias: wake-nas]", listing)
        self.assertIn("docs", listing)
        self.assertNotIn("_scratch", listing)

    def test_alias_and_canonical_group_select_the_same_rows(self):
        for short, full, recipe, other_recipe in (
            ("nas", "synology", "send-wol-signal", "prompt-preview"),
            ("gh", "github-cli", "pr-list", "send-wol-signal"),
            ("omp", "oh-my-posh", "prompt-preview", "pr-list"),
        ):
            with self.subTest(short=short):
                listing = self.run_listing("ls", short)
                self.assertEqual(listing, self.run_listing("ls", full))
                self.assertIn(f"[{full}]  [alias: {short}]", listing)
                self.assertIn(recipe, listing)
                self.assertNotIn(other_recipe, listing)
                self.assertNotIn("_scratch", listing)
        self.assertIn("show-config", self.run_listing("ls", "nas"))
        self.assertIn("show-config", self.run_listing("ls", "gh"))

    def test_unknown_group_is_literal_and_fails_without_running_a_recipe(self):
        value = "$(touch recipe-ran)"
        result = self.run_just("ls", value)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(value, result.stderr)
        self.assertFalse(self.marker.exists())

    def test_ordinary_recipe_alias_still_runs_its_original_recipe(self):
        result = self.run_just("wake-nas")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, "wakeonlan <NAS_MAC_ADDRESS>\n")


if __name__ == "__main__":
    unittest.main(verbosity=2)
