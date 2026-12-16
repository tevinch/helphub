"""Check an installed uv against S2FFT's build settings, without installing packages."""

import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

uv = shutil.which(sys.argv[1] if len(sys.argv) > 1 else "uv")
if not uv:
    raise SystemExit("Pass the path to an installed uv as the first argument.")
uv = os.path.abspath(uv)
settings = Path("pyproject.toml").read_bytes()
print(uv, subprocess.check_output([uv, "--version"], text=True).strip())

with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    (root / "pyproject.toml").write_bytes(settings)

    def run(*args):
        result = subprocess.run(
            [uv, "--offline", "--no-cache", *args], cwd=root, text=True,
            capture_output=True, check=True,
        )
        if "unknown field `extra-build-variables`" in result.stderr:
            raise SystemExit("This uv rejected extra-build-variables. Check for uv >= 0.8.6.")
        if "Failed to parse" in result.stderr:
            raise SystemExit("Another configuration error occurred. Check uv venv diagnostics.")
        return result.stdout + result.stderr

    run("venv", "--python", sys.executable, "test-env")
    venv = root / "test-env"
    interpreter = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    prefix = subprocess.check_output(
        [interpreter, "-I", "-c", "import sys; print(sys.prefix)"], text=True,
    ).strip()
    if not venv.samefile(prefix):
        raise SystemExit("Unexpected Python environment.")
    print("Temporary environment works.")

    # Show resolved options only. Do not print the full settings, which can include URLs.
    output = run("--show-settings", "pip", "install", "--dry-run", "so3")
    if not re.search(
        r'extra_build_variables:.*?"so3",?\s*\):\s*\{[^}]*'
        r'"CMAKE_POLICY_VERSION_MINIMUM":\s*"3\.5"', output, re.DOTALL,
    ):
        raise SystemExit("Could not confirm the so3 setting. Check the file and uv output format.")
    print("so3 build setting found: CMAKE_POLICY_VERSION_MINIMUM=3.5")
