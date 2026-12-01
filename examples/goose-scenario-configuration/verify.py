"""Run the sample against a local HTTP server and check the requests it receives."""

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
from threading import Thread
import unittest


class FixtureHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.server.requests.append((self.command, self.path))
        if self.server.redirect and self.path == "/primary":
            self.send_response(302)
            self.send_header("Location", "/redirected")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("Content-Length", "2")
        self.end_headers()
        self.wfile.write(b"ok")

    def log_message(self, *_):
        pass


class ScenarioTests(unittest.TestCase):
    def setUp(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), FixtureHandler)
        server.requests = []
        server.redirect = False
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(thread.join)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        self.host = f"http://127.0.0.1:{server.server_port}"
        self.requests = server.requests
        self.server = server

    def run_example(self, *arguments):
        return subprocess.run(
            [self.binary, *arguments],
            capture_output=True,
            text=True,
            timeout=20,
            check=False,
        )

    def test_help_includes_native_and_application_options(self):
        result = self.run_example("--help")
        self.assertEqual(result.returncode, 0, result.stderr)
        for flag in ("--host", "--users", "--iterations", "--variant", "--include-extra"):
            self.assertIn(flag, result.stdout)
        self.assertEqual(self.requests, [])

    def test_default_settings_make_one_request(self):
        result = self.run_example("--host", self.host, "--users", "1", "--iterations", "1", "--quiet")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.requests, [("GET", "/primary")])

    def test_variant_and_extra_request_reach_the_same_scenario(self):
        result = self.run_example("--host", self.host, "--variant", "compact", "--include-extra")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(
            self.requests,
            [("GET", "/primary?variant=compact"), ("GET", "/extra?variant=compact")],
        )

    def test_application_flags_work_independently(self):
        result = self.run_example("--host", self.host, "--variant", "detailed")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.requests, [("GET", "/primary?variant=detailed")])
        self.requests.clear()

        result = self.run_example("--host", self.host, "--include-extra")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(self.requests, [("GET", "/primary"), ("GET", "/extra")])

    def test_fixture_redirect_is_not_followed(self):
        self.server.redirect = True
        result = self.run_example("--host", self.host)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("the fixture request failed", result.stderr)
        self.assertEqual(self.requests, [("GET", "/primary")])

    def test_invalid_arguments_never_reach_the_fixture(self):
        cases = [
            (("--host", "http://192.0.2.10:1"), "loopback"),
            (("--host", self.host + "/another"), "loopback"),
            (("--host", self.host, "--users", "2"), "one user"),
            (("--host", self.host, "--iterations", "2"), "one iteration"),
            (("--host", self.host, "--variant", "unknown"), "invalid value"),
            (("--host", self.host, "--websocket"), "unexpected argument"),
            (("--host", self.host, "--typo"), "unexpected argument"),
        ]
        for arguments, message in cases:
            with self.subTest(arguments=arguments):
                result = self.run_example(*arguments)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(message, result.stderr)
                self.assertEqual(self.requests, [])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("binary", type=Path)
    options, unittest_args = parser.parse_known_args()
    ScenarioTests.binary = str(options.binary.resolve())
    unittest.main(argv=[__file__, *unittest_args])
