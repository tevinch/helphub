from pathlib import Path
from tempfile import TemporaryDirectory
import argparse
import json
import os
import shutil
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument("--lnav", default="lnav", help="Path to the lnav executable")
args = parser.parse_args()
exe = shutil.which(args.lnav)
if exe is None:
    parser.error("lnav is required")
exe = str(Path(exe).resolve())

directory = Path(__file__).resolve().parent
sample = directory / "sample.log"
original = sample.read_bytes()


def read_fields(line, mode, env):
    script = "|./inspect-message.lnav"
    if mode:
        script += f" {mode}"
    result = subprocess.run(
        [exe, "-n", "-N", "-c", f":goto {line}", "-c", script,
         "-c", ":write-json-to -", sample.name],
        cwd=directory, env=env, capture_output=True, text=True, check=True,
    )
    assert not result.stderr, result.stderr
    rows = json.loads(result.stdout)
    assert rows and all(row["log_line"] == line for row in rows), rows
    fields = {row["field"]: (row["kind"], row["value"]) for row in rows}
    assert len(fields) == len(rows), rows
    return fields


with TemporaryDirectory() as state:
    config = Path(state) / "config"
    cache = Path(state) / "cache"
    config.mkdir()
    cache.mkdir()
    env = dict(os.environ, XDG_CONFIG_HOME=str(config), XDG_CACHE_HOME=str(cache))

    plain = read_fields(0, None, env)
    assert plain == {
        "$.time": ("text", "2026-12-17T09:35:00Z"),
        "$.level": ("text", "info"),
        "$.service": ("text", "payments"),
        "$.msg": ("text", "Report ready"),
        '$."duration_ms"': ("integer", 42),
    }

    nested = read_fields(1, "logfmt", env)
    assert nested["$.container"] == ("text", "report-worker")
    assert nested["$.level"] == ("text", "error")
    assert nested["$.msg.level"] == ("text", "warn")
    assert nested['$.msg."user_id"'] == ("integer", 908)
    assert nested["$.msg.err.msg"] == ("text", "upstream timeout")
    assert nested["$.msg.err.host"] == ("text", "db-replica")
    assert nested["$.msg.retries"] == ("integer", 3)

    payload = read_fields(2, "json", env)
    assert payload["$.service"] == ("text", "indexer")
    assert payload["$.msg.attempts[0]"] == ("integer", 2)
    assert payload["$.msg.attempts[1]"] == ("integer", 4)
    assert payload["$.msg.ok"] == ("false", "false")
    assert payload["$.msg.details.cached"] == ("true", "true")
    assert payload["$.msg.details.note"] == ("null", "null")

    assert read_fields(3, "json", env)["$.msg"] == ("text", '{"broken":')
    no_suffix = read_fields(4, "logfmt", env)
    assert no_suffix["$.msg.err"] == ("text", "retry in a moment: host=db-replica extra words")
    assert "$.msg.err.host" not in no_suffix
    assert read_fields(5, "logfmt", env)["$.msg"] == ("text", 'status=slow note="still running')
    empty = read_fields(6, "json", env)
    assert empty['$.msg."empty_list"'] in (("array", "[]"), ("array", []))
    assert empty['$.msg."empty_record"'] in (("object", "{}"), ("object", {}))
    assert empty["$.msg.labels[0]"] == ("text", "a")
    assert read_fields(7, "json", env)["$.msg"] == ("text", "7")
    assert read_fields(1, "logfmt", env) == nested
    assert read_fields(0, None, env) == plain

assert sample.read_bytes() == original
print("Focused log records, nested fields, and unchanged input verified.")
