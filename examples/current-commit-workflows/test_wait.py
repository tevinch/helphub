"""Integration checks: real gh binary, local HTTPS fixtures, no GitHub account."""
import contextlib
import http.server
import json
import os
from pathlib import Path
import signal
import shutil
import ssl
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent
SCRIPT = ROOT / "wait-current.py"
SHA = "a" * 40


def run_row(ident=11, workflow=1, number=1, attempt=1, status="completed",
            conclusion="success", branch="topic", sha=SHA):
    return {
        "id": ident, "name": "Build" if workflow == 1 else "Tests",
        "workflow_id": workflow, "run_number": number, "run_attempt": attempt,
        "status": status, "conclusion": conclusion, "event": "push",
        "head_branch": branch, "head_sha": sha,
        "created_at": "2026-12-08T00:00:00Z", "updated_at": "2026-12-08T00:00:01Z",
        "run_started_at": "2026-12-08T00:00:00Z",
        "html_url": f"https://github.com/example/project/actions/runs/{ident}",
        "head_commit": {"message": "fixture"},
    }


class Fixture:
    def __init__(self, frames, error=False):
        self.frames, self.error, self.requests, self.count = frames, error, [], 0
        self.sha = SHA

    def handle(self, handler):
        url = urlsplit(handler.path)
        query = parse_qs(url.query)
        self.requests.append((url.path, query))
        if url.path.endswith("/actions/runs"):
            if query.get("branch") != ["topic"] or query.get("head_sha") != [self.sha]:
                handler.send_error(400, "missing exact branch/SHA filters")
                return
            if self.error:
                handler.send_error(503, "fixture service unavailable")
                return
            frame = self.frames[min(self.count, len(self.frames) - 1)]
            self.count += 1
            payload = {"total_count": len(frame), "workflow_runs": frame}
        elif url.path.endswith("/actions/workflows"):
            payload = {"total_count": 2, "workflows": [
                {"id": 1, "name": "Build", "path": ".github/workflows/build.yml", "state": "active"},
                {"id": 2, "name": "Tests", "path": ".github/workflows/tests.yml", "state": "active"},
            ]}
        else:
            handler.send_error(404, "unknown fixture route")
            return
        body = json.dumps(payload).encode()
        handler.send_response(200)
        handler.send_header("Content-Type", "application/json")
        handler.send_header("Content-Length", str(len(body)))
        handler.end_headers()
        handler.wfile.write(body)


class WaitIntegration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.dir = Path(cls.tmp.name)
        binary = os.environ.get("GH_TEST_BINARY") or shutil.which("gh")
        if not binary:
            raise unittest.SkipTest("Install gh, or set GH_TEST_BINARY to its executable")
        (cls.dir / "bin").mkdir()
        (cls.dir / "bin" / "gh").symlink_to(Path(binary).resolve())
        subprocess.run([
            "/usr/bin/openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes",
            "-keyout", str(cls.dir / "key.pem"), "-out", str(cls.dir / "cert.pem"),
            "-days", "1", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost",
        ], check=True, capture_output=True)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    @contextlib.contextmanager
    def fixture(self, frames, error=False):
        fixture = Fixture(frames, error)

        class Handler(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                fixture.handle(self)

            def log_message(self, *args):
                pass

        server = http.server.ThreadingHTTPServer(("localhost", 0), Handler)
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(self.dir / "cert.pem", self.dir / "key.pem")
        server.socket = ctx.wrap_socket(server.socket, server_side=True)
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        env = {
            "PATH": str(self.dir / "bin") + ":/usr/bin:/bin:/opt/homebrew/bin",
            "GH_CONFIG_DIR": str(self.dir / "config"),
            "GH_HOST": f"localhost:{server.server_port}",
            "GH_ENTERPRISE_TOKEN": "local-fixture-only",
            "SSL_CERT_FILE": str(self.dir / "cert.pem"),
            "GH_PROMPT_DISABLED": "1", "GH_PAGER": "cat", "NO_COLOR": "1",
            "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": "/dev/null",
            "GIT_CONFIG_SYSTEM": "/dev/null",
        }
        command = [sys.executable, str(SCRIPT), "--repo", "example/project", "--branch", "topic",
                   "--commit", SHA, "--interval", "0.02", "--settle", "0.04",
                   "--discovery-timeout", "0.5", "--timeout", "4"]
        try:
            yield fixture, command, env
        finally:
            server.shutdown()
            server.server_close()
            worker.join()

    def invoke(self, frames, extra=(), error=False):
        with self.fixture(frames, error) as (fixture, command, env):
            result = subprocess.run(command + list(extra), env=env, capture_output=True, text=True, timeout=8)
            return result, fixture

    def test_all_success_returns_zero_after_real_gh_requests(self):
        result, fixture = self.invoke([[run_row(), run_row(22, 2)]])
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("2 workflow runs succeeded", result.stdout)
        self.assertGreaterEqual(fixture.count, 2, "must observe a stable completion, not return immediately")
        self.assertTrue(any(path.endswith("/actions/workflows") for path, _ in fixture.requests),
                        "real gh must resolve workflow names through its own API integration")

    def test_failure_still_waits_for_other_workflows(self):
        first = [run_row(conclusion="failure"), run_row(22, 2, status="in_progress", conclusion="")]
        last = [run_row(conclusion="failure"), run_row(22, 2)]
        result, fixture = self.invoke([first, last])
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn("Tests: success", result.stdout)
        self.assertGreaterEqual(fixture.count, 3)

    def test_non_success_conclusions_fail(self):
        for conclusion in ["cancelled", "skipped", "neutral", "timed_out", "action_required", "startup_failure", "stale"]:
            with self.subTest(conclusion=conclusion):
                result, _ = self.invoke([[run_row(conclusion=conclusion)]])
                self.assertEqual(result.returncode, 1, result.stderr)

    def test_creation_race_and_expected_workflow(self):
        result, fixture = self.invoke([[], [run_row()], [run_row(), run_row(22, 2)]],
                                     ["--expect", "Build", "--expect", "Tests"])
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("2 workflow runs succeeded", result.stdout)
        self.assertGreaterEqual(fixture.count, 4)

    def test_expected_already_completed_workflows_return_immediately(self):
        with self.fixture([[run_row(), run_row(22, 2)]]) as (fixture, command, env):
            index = command.index("--settle")
            del command[index:index + 2]
            result = subprocess.run(command + ["--expect", "Build", "--expect", "Tests"],
                                    env=env, capture_output=True, text=True, timeout=8)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(fixture.count, 1)

    def test_absent_runs_fail_instead_of_reporting_success(self):
        result, _ = self.invoke([[]])
        self.assertEqual(result.returncode, 2)
        self.assertIn("No runs", result.stderr)

    def test_missing_expected_workflow_fails(self):
        result, _ = self.invoke([[run_row()]], ["--expect", "Tests"])
        self.assertEqual(result.returncode, 2)
        self.assertIn("Tests", result.stderr)

    def test_latest_run_and_attempt_determine_result(self):
        old = run_row(10, number=1, conclusion="failure")
        pending = run_row(11, number=2, attempt=2, status="in_progress", conclusion="")
        last = run_row(11, number=2, attempt=2)
        result, fixture = self.invoke([[old, pending], [old, last]])
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("1 workflow runs succeeded", result.stdout)
        self.assertGreaterEqual(fixture.count, 3)

    def test_wrong_branch_and_sha_do_not_poison_current_commit(self):
        rows = [run_row(), run_row(22, 2, branch="other", conclusion="failure"),
                run_row(33, 2, sha="b" * 40, conclusion="failure")]
        result, _ = self.invoke([rows])
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("1 workflow runs succeeded", result.stdout)

    def test_api_error_fails_closed(self):
        result, _ = self.invoke([[]], error=True)
        self.assertEqual(result.returncode, 2)
        self.assertIn("503", result.stderr)

    def test_current_local_head_and_branch_are_used(self):
        with tempfile.TemporaryDirectory() as work:
            git_env = {"PATH": "/usr/bin:/bin:/opt/homebrew/bin", "GIT_CONFIG_NOSYSTEM": "1",
                       "GIT_CONFIG_GLOBAL": "/dev/null", "GIT_CONFIG_SYSTEM": "/dev/null"}
            subprocess.run(["git", "-c", "init.templateDir=", "init", "-b", "topic", work],
                           env=git_env, check=True, capture_output=True)
            subprocess.run(["git", "-C", work, "-c", "core.hooksPath=/dev/null",
                            "-c", "commit.gpgsign=false", "-c", "user.name=Tevinch",
                            "-c", "user.email=tevin.chang@live.com", "commit", "--allow-empty",
                            "-m", "Workflow fixture"], env=git_env, check=True, capture_output=True)
            sha = subprocess.check_output(["git", "-C", work, "rev-parse", "HEAD"],
                                          env=git_env, text=True).strip()
            with self.fixture([[run_row(sha=sha)]]) as (fixture, command, env):
                fixture.sha = sha
                for flag in ["--branch", "--commit"]:
                    index = command.index(flag)
                    del command[index:index + 2]
                result = subprocess.run(command, env=env, cwd=work, capture_output=True, text=True, timeout=8)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertIn(sha, result.stdout)
                self.assertGreaterEqual(fixture.count, 2)

    def test_capped_result_does_not_report_partial_success(self):
        rows = [run_row(ident=number, number=number) for number in range(1, 1001)]
        result, _ = self.invoke([rows])
        self.assertEqual(result.returncode, 2)
        self.assertIn("cap", result.stderr)

    def test_overall_timeout_for_pending_workflow(self):
        result, _ = self.invoke([[run_row(status="in_progress", conclusion="")]], ["--timeout", "0.3"])
        self.assertEqual(result.returncode, 2)
        self.assertIn("Timed out", result.stderr)

    def test_interrupt_is_130(self):
        with self.fixture([[run_row(status="in_progress", conclusion="")]]) as (fixture, command, env):
            process = subprocess.Popen(command, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                       text=True, start_new_session=True)
            deadline = time.monotonic() + 4
            while fixture.count < 1 and time.monotonic() < deadline:
                time.sleep(0.02)
            self.assertGreaterEqual(fixture.count, 1)
            os.killpg(process.pid, signal.SIGINT)
            stdout, stderr = process.communicate(timeout=4)
            self.assertEqual(process.returncode, 130, stdout + stderr)


if __name__ == "__main__":
    unittest.main(verbosity=2)
