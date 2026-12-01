from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile


def archive_results(source: Path) -> Path:
    """Archive a finished notebook output directory as a sibling ZIP."""
    source = source.absolute()
    if source.is_symlink():
        raise ValueError(f"Output directory is a symbolic link: {source}")
    if not source.is_dir():
        raise NotADirectoryError(source)

    destination = source.with_name(f"{source.name}.zip")
    if destination.is_symlink():
        raise ValueError(f"ZIP destination is a symbolic link: {destination}")

    with TemporaryDirectory(prefix=".results-zip-", dir=source.parent) as staging:
        staged_zip = Path(staging) / destination.name
        with ZipFile(staged_zip, mode="w", compression=ZIP_DEFLATED) as archive:
            _write_entries(archive, source, source)
        staged_zip.replace(destination)
    return destination


def _write_entries(archive: ZipFile, source: Path, directory: Path) -> None:
    for path in sorted(directory.iterdir()):
        if path.is_symlink():
            raise ValueError(f"Output contains a symbolic link: {path.relative_to(source)}")
        is_directory = path.is_dir()
        if not is_directory and not path.is_file():
            raise ValueError(f"Output contains a non-regular entry: {path.relative_to(source)}")
        archive.write(path, arcname=path.relative_to(source).as_posix())
        if is_directory:
            _write_entries(archive, source, path)
