"""Pass one option through a Pydantic Settings CLI without splitting it."""

import subprocess
import sys

from normalize import for_dash

from pydantic_settings import BaseSettings, CliApp


class Dash(BaseSettings, cli_parse_args=True):
    flag: str = "--features"


if __name__ == "__main__":
    settings = CliApp.run(Dash, cli_args=for_dash(sys.argv[1:]))
    # A fixed child program shows exactly which arguments reached it.
    probe = "import json, sys; print(json.dumps(sys.argv[1:]))"
    subprocess.run([sys.executable, "-c", probe, settings.flag], check=True)
