import argparse
import http.client
import os
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
from html.parser import HTMLParser
from pathlib import Path


HERE = Path(__file__).resolve().parent
RUNNER = [sys.executable, str(HERE / "hugo_params.py")]
VERSION = "000 release candidate=2"
BASELINE = {
    "debug": "off",
    "debug-type": "bool",
    "version": "default version",
    "version-type": "string",
    "production": "true",
    "footer": "inherited footer",
    "link-label": "inherited link",
    "inherited-environment": "development",
}


def equal(label, actual, expected):
    if actual != expected:
        raise AssertionError(f"{label}: expected {expected!r}, got {actual!r}")


def fields(page):
    parser = Paragraphs()
    parser.feed(page.decode("utf-8"))
    parser.close()
    return parser.values


class Paragraphs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.key = None
        self.values = {}

    def handle_starttag(self, tag, attrs):
        if tag == "p":
            self.key = dict(attrs).get("id")
            if self.key is not None:
                self.values[self.key] = ""

    def handle_data(self, text):
        if self.key is not None:
            self.values[self.key] += text

    def handle_endtag(self, tag):
        if tag == "p":
            self.key = None


def read_server(process, port):
    deadline = time.monotonic() + 10
    while time.monotonic() < deadline and process.poll() is None:
        connection = http.client.HTTPConnection("127.0.0.1", port, timeout=0.5)
        try:
            connection.request("GET", "/")
            response = connection.getresponse()
            if response.status == 200:
                return fields(response.read())
        except (OSError, http.client.HTTPException):
            time.sleep(0.05)
        finally:
            connection.close()
    raise AssertionError("Hugo did not serve the expected page on the loopback port")


def serve(prefix, site, env):
    with socket.socket() as reserve:
        reserve.bind(("127.0.0.1", 0))
        port = reserve.getsockname()[1]
    args = [
        "server", "--source", str(site), "--environment", "production", "--bind", "127.0.0.1",
        "--port", str(port), "--renderToMemory", "--watch=false", "--disableLiveReload",
    ]
    group = {"start_new_session": True}
    if os.name == "nt":
        group = {"creationflags": subprocess.CREATE_NEW_PROCESS_GROUP}
    with tempfile.TemporaryFile() as log:
        process = subprocess.Popen(prefix + args, env=env, stdout=log, stderr=log, **group)
        try:
            return read_server(process, port)
        except AssertionError as error:
            log.seek(0)
            raise AssertionError(log.read().decode("utf-8", "replace")) from error
        finally:
            if process.poll() is None:
                if os.name == "nt":
                    process.send_signal(signal.CTRL_BREAK_EVENT)
                else:
                    os.killpg(process.pid, signal.SIGTERM)
            process.wait(timeout=10)


def main():
    parser = argparse.ArgumentParser(description="Check the parameter helper using a real Hugo site.")
    parser.add_argument("--baseline", action="store_true", help="expect the override with bare Hugo")
    options = parser.parse_args()

    env = {key: value for key, value in os.environ.items() if not key.startswith("HUGO")}
    env.update({
        "HUGO_ENVIRONMENT": "development",
        "HUGO_PARAMS_FOOTER": "inherited footer",
        "HUGO_PARAMS_LINKS_LABEL": "inherited link",
    })
    expected = dict(BASELINE, debug="on", version=VERSION)
    with tempfile.TemporaryDirectory() as temporary:
        site = Path(temporary) / "sample site"
        shutil.copytree(HERE / "site", site)
        config = site / "hugo.toml"
        original = config.read_bytes()
        initial = serve(["hugo"], site, env)
        equal("Bare Hugo production server", initial, BASELINE)
        if options.baseline:
            equal("Requested overrides without the helper", initial, expected)
            return

        inherited_aliases = dict(env, HUGO_PARAMS_VERSION="inherited canonical")
        inherited_aliases["HUGO_params_version"] = "inherited mixed case"
        inherited_aliases["HUGOxPARAMSxVERSION"] = "inherited alternate delimiter"
        parameters = ["--param", "showTemplateInfo=true", "--param", f"version={VERSION}", "--"]
        equal("Production server with both overrides", serve(RUNNER + parameters, site, inherited_aliases), expected)
        next_parameters = [
            "--param", "version=stale", "--param", "VERSION=000", "--param", "showTemplateInfo=false", "--",
        ]
        equal("Second server run with a string version", serve(RUNNER + next_parameters, site, env), dict(BASELINE, version="000"))
        equal("Next server run without overrides", serve(RUNNER + ["--"], site, env), BASELINE)

        destination = Path(temporary) / "built pages"
        subprocess.run(
            RUNNER + parameters + [
                "build", "--source", str(site), "--environment", "production", "--destination", str(destination),
            ],
            env=inherited_aliases,
            capture_output=True,
            check=True,
        )
        equal("Production build written to disk", fields((destination / "index.html").read_bytes()), expected)
        equal("Site config bytes", config.read_bytes(), original)

    invalid = ["server", "--unknown-hugo-option"]
    bare_error = subprocess.run(["hugo"] + invalid, env=env, capture_output=True)
    wrapped_error = subprocess.run(RUNNER + ["--"] + invalid, env=env, capture_output=True)
    if bare_error.returncode == 0 or b"unknown-hugo-option" not in bare_error.stderr:
        raise AssertionError("Bare Hugo did not reject the invalid option as expected")
    equal("Hugo exit status", wrapped_error.returncode, bare_error.returncode)
    equal("Hugo stdout", wrapped_error.stdout, bare_error.stdout)
    equal("Hugo stderr", wrapped_error.stderr, bare_error.stderr)
    print("Hugo checks passed for production server, build, typed overrides, isolation, and exit status.")


if __name__ == "__main__":
    main()
