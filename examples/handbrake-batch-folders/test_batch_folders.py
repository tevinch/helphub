from datetime import datetime
from pathlib import Path, PureWindowsPath
import json
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from batch_folders import output_path, transcode


STARTED = datetime(2026, 11, 13, 11, 49)


class BatchFolderTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.source = self.root / "Movie A"
        self.source.mkdir()
        self.preset = self.root / "Exported MP4.json"
        self.preset.write_text(json.dumps({"PresetList": [{
            "PresetName": "Custom MP4", "FileFormat": "av_mp4", "Folder": False,
        }]}), encoding="utf-8")
        self.options = dict(cli="HandBrakeCLI", preset_file=self.preset, preset="Custom MP4")

    def test_windows_sibling_names(self):
        source = PureWindowsPath(r"D:\Rips\Movie A\title.mkv")
        for mode, folder in [
            ("time", "11-49 Movie A"),
            ("date", "2026-11-13 Movie A"),
            ("date-time", "2026-11-13_11-49 Movie A"),
        ]:
            with self.subTest(mode=mode):
                self.assertEqual(output_path(source, STARTED, mode),
                                 PureWindowsPath("D:/Rips", folder, "title.mp4"))

    def test_directory_order_case_and_single_clock_read(self):
        first = self.source / "A title.MKV"
        second = self.source / "z title.mkv"
        for path in (first, second):
            path.write_bytes(b"source")
        (self.source / "ignore.mp4").write_bytes(b"ignored")
        subfolder = self.source / "extra"
        subfolder.mkdir()
        (subfolder / "ignore.mkv").write_bytes(b"ignored")
        out_folder = self.root / "11-49 Movie A"

        def encode(args, *, check):
            self.assertTrue(check)
            self.assertEqual(args[:5], [
                "HandBrakeCLI", "--preset-import-file", str(self.preset), "--preset", "Custom MP4",
            ])
            self.assertEqual(args[5], "-i")
            self.assertEqual(args[7], "-o")
            self.assertTrue(out_folder.is_dir())
            output = Path(args[8])
            self.assertEqual(output.parent.parent, out_folder)
            output.write_bytes(b"encoded")

        open_path = Path.open

        def open_without_placeholder(path, mode="r", *args, **kwargs):
            self.assertFalse(path.parent == out_folder and mode == "xb", "published an empty placeholder")
            return open_path(path, mode, *args, **kwargs)

        with (
            patch("batch_folders.datetime") as clock,
            patch("batch_folders.subprocess.run", side_effect=encode) as run,
            patch.object(Path, "open", autospec=True, side_effect=open_without_placeholder),
        ):
            clock.now.return_value = STARTED
            result = transcode([self.source], **self.options)
        clock.now.assert_called_once_with()
        self.assertEqual([Path(call.args[0][6]) for call in run.call_args_list], [first, second])
        self.assertEqual(result, [out_folder / "A title.mp4", out_folder / "z title.mp4"])
        self.assertEqual(sorted(out_folder.iterdir()), result)
        self.assertEqual([path.read_bytes() for path in result], [b"encoded", b"encoded"])
        self.assertEqual([path.read_bytes() for path in (first, second)], [b"source", b"source"])

    def test_refuses_existing_folder_before_encoding(self):
        source = self.source / "a.mkv"
        source.write_bytes(b"source")
        destination = self.root / "11-49 Movie A"
        destination.mkdir()
        existing = destination / "a.mp4"
        existing.write_bytes(b"keep")
        with patch("batch_folders.subprocess.run") as run, self.assertRaises(FileExistsError):
            transcode([source], started_at=STARTED, **self.options)
        run.assert_not_called()
        self.assertEqual(existing.read_bytes(), b"keep")

    def test_failure_cleans_partial_encode_and_releases_empty_folder(self):
        source = self.source / "a.mkv"
        source.write_bytes(b"source")

        def fail(args, *, check):
            Path(args[-1]).write_bytes(b"partial")
            raise subprocess.CalledProcessError(1, args)

        with patch("batch_folders.subprocess.run", side_effect=fail), self.assertRaises(subprocess.CalledProcessError):
            transcode([source], started_at=STARTED, **self.options)
        self.assertFalse((self.root / "11-49 Movie A").exists())
        self.assertEqual(source.read_bytes(), b"source")

    def test_preserves_a_competing_file_created_during_encode(self):
        source = self.source / "a.mkv"
        source.write_bytes(b"source")
        target = self.root / "11-49 Movie A" / "a.mp4"

        def encode(args, *, check):
            Path(args[-1]).write_bytes(b"encoded")
            target.write_bytes(b"competing output")

        with patch("batch_folders.subprocess.run", side_effect=encode), self.assertRaises(FileExistsError):
            transcode([source], started_at=STARTED, **self.options)
        self.assertEqual(list(target.parent.iterdir()), [target])
        self.assertEqual(target.read_bytes(), b"competing output")

    def test_rejects_non_mp4_preset(self):
        source = self.source / "a.mkv"
        source.write_bytes(b"source")
        self.preset.write_text(self.preset.read_text().replace("av_mp4", "av_mkv"))
        with patch("batch_folders.subprocess.run") as run, self.assertRaisesRegex(ValueError, "MP4"):
            transcode([source], started_at=STARTED, **self.options)
        run.assert_not_called()
        self.assertFalse((self.root / "11-49 Movie A").exists())


if __name__ == "__main__":
    unittest.main()
