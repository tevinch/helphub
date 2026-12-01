import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

from archive_results import archive_results


class ArchiveResultsTest(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.workspace = Path(self.temporary.name)
        self.source = self.workspace / "results"
        (self.source / "nested" / "empty").mkdir(parents=True)
        self.payload = self.source / "nested" / "café.bin"
        self.payload.write_bytes(b"\x00\xfforiginal")
        (self.source / "summary.txt").write_text("first\n", encoding="utf-8")
        self.destination = self.workspace / "results.zip"

    def test_archives_relative_paths_unicode_bytes_and_empty_directories(self):
        self.assertEqual(archive_results(self.source), self.destination)
        with ZipFile(self.destination) as result:
            self.assertEqual(
                set(result.namelist()),
                {"nested/", "nested/empty/", "nested/café.bin", "summary.txt"},
            )
            self.assertTrue(result.getinfo("nested/empty/").is_dir())
            self.assertEqual(result.read("nested/café.bin"), b"\x00\xfforiginal")
            self.assertEqual(result.read("summary.txt"), b"first\n")
        self.assertEqual(self.payload.read_bytes(), b"\x00\xfforiginal")

    def test_rebuilds_after_a_file_changes_and_one_is_removed(self):
        archive_results(self.source)
        self.payload.write_bytes(b"\x00\xfeupdated")
        self.source.joinpath("summary.txt").unlink()
        archive_results(self.source)
        with ZipFile(self.destination) as result:
            self.assertEqual(
                set(result.namelist()),
                {"nested/", "nested/empty/", "nested/café.bin"},
            )
            self.assertEqual(result.read("nested/café.bin"), b"\x00\xfeupdated")
        self.assertEqual(self.payload.read_bytes(), b"\x00\xfeupdated")

    def test_rejects_file_and_directory_symlinks_without_replacing_old_archive(self):
        archive_results(self.source)
        original = self.destination.read_bytes()
        outside = self.workspace / "outside"
        outside.mkdir()
        secret = outside / "outside.txt"
        secret.write_text("outside of results", encoding="utf-8")
        for target in (outside, secret):
            link = self.source / "link"
            with self.subTest(target=target.name):
                link.symlink_to(target)
                with self.assertRaisesRegex(ValueError, "symbolic link"):
                    archive_results(self.source)
                link.unlink()
                self.assertEqual(self.destination.read_bytes(), original)

    def test_rejects_link_as_source_or_archive_path(self):
        source_link = self.workspace / "source-link"
        source_link.symlink_to(self.source)
        with self.assertRaisesRegex(ValueError, "symbolic link"):
            archive_results(source_link)
        linked_file = self.workspace / "keep.txt"
        linked_file.write_bytes(b"keep")
        self.destination.symlink_to(linked_file)
        with self.assertRaisesRegex(ValueError, "symbolic link"):
            archive_results(self.source)
        self.assertEqual(linked_file.read_bytes(), b"keep")

    def test_write_failure_leaves_previous_archive_and_no_staging_files(self):
        archive_results(self.source)
        previous = self.destination.read_bytes()
        with patch.object(ZipFile, "write", side_effect=OSError("write failed")):
            with self.assertRaisesRegex(OSError, "write failed"):
                archive_results(self.source)
        self.assertEqual(self.destination.read_bytes(), previous)
        self.assertEqual(
            set(path.name for path in self.workspace.iterdir()),
            {"results", "results.zip"},
        )
