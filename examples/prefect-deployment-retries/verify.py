import json
import os
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
from contextlib import contextmanager
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import ProxyHandler, Request, build_opener


@contextmanager
def local_process(command, directory, environment, log_name):
    log_file = directory / log_name
    with log_file.open("w", encoding="utf-8") as log:
        process = subprocess.Popen(
            [sys.executable, *command],
            cwd=directory,
            env=environment,
            stdout=log,
            stderr=subprocess.STDOUT,
            start_new_session=True,
        )
        try:
            yield process
        except Exception:
            print(log_file.read_text(encoding="utf-8")[-5000:], file=sys.stderr)
            raise
        finally:
            if process.poll() is None:
                os.killpg(process.pid, signal.SIGTERM)
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    os.killpg(process.pid, signal.SIGKILL)
                    process.wait(timeout=10)


def wait_until(check, process, description):
    deadline = time.monotonic() + 60
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise RuntimeError(f"Process exited {process.returncode} waiting for {description}")
        try:
            result = check()
        except HTTPError as error:
            if error.code != 404:
                raise
        except URLError:
            pass
        else:
            if result:
                return result
        time.sleep(0.2)
    raise TimeoutError(f"Timed out waiting for {description}")


def request_api(url, payload=None):
    opener = build_opener(ProxyHandler({}))
    request = Request(url)
    if payload is not None:
        request = Request(url, json.dumps(payload).encode(), {"Content-Type": "application/json"})
    with opener.open(request, timeout=5) as response:
        return json.load(response)


def check_deployment(deployment, source, entrypoint, cron):
    assert deployment["entrypoint"].endswith(f"flows.py:{entrypoint}"), deployment
    assert deployment["parameters"] == {"source": source}, deployment
    schema = deployment["parameter_openapi_schema"]
    assert schema["required"] == ["source"], schema
    assert schema["properties"]["source"]["type"] == "string", schema
    assert schema["properties"]["destination"]["default"] == "bq", schema
    assert len(deployment["schedules"]) == 1, deployment
    schedule = deployment["schedules"][0]
    assert schedule["active"] and schedule["schedule"]["cron"] == cron, schedule


def check_run(api, runner, data_dir, deployment, failures, state, attempt_count, retries):
    source = deployment["parameters"]["source"]
    (data_dir / "failures.json").write_text(json.dumps({source: failures}), encoding="utf-8")
    run = request_api(f"{api}/deployments/{deployment['id']}/create_flow_run", {})
    run_url = f"{api}/flow_runs/{run['id']}"

    def finished_run():
        current = request_api(run_url)
        if current["state_type"] in {"COMPLETED", "FAILED", "CRASHED", "CANCELLED"}:
            return current
        return None

    finished = wait_until(finished_run, runner, f"{source} to finish")
    assert finished["state_type"] == state, finished["state"]
    assert finished["flow_id"] == deployment["flow_id"], finished
    assert finished["deployment_id"] == deployment["id"], finished
    assert finished["parameters"]["source"] == source, finished

    run_dir = data_dir / run["id"]
    attempts = [json.loads(line) for line in (run_dir / "attempts.jsonl").read_text().splitlines()]
    assert len(attempts) == attempt_count, attempts
    assert all(attempt["source"] == source for attempt in attempts), attempts
    assert all(attempt["destination"] == "bq" for attempt in attempts), attempts
    assert finished["run_count"] == attempt_count, finished
    assert finished["empirical_policy"]["retries"] == retries, finished

    if attempt_count > 1:
        assert finished["empirical_policy"]["retry_delay"] == 1, finished
        states = request_api(f"{api}/flow_run_states/?flow_run_id={run['id']}")
        assert any(item["name"] == "AwaitingRetry" for item in states), states
        gap = attempts[1]["time"] - attempts[0]["time"]
        assert gap >= 1, attempts
        print(f"  Retry gap: {gap:.2f} seconds")

    result_file = run_dir / "result.json"
    if state == "COMPLETED":
        assert json.loads(result_file.read_text()) == {
            "source": source,
            "destination": "bq",
            "data": "example record",
        }
    else:
        assert not result_file.exists(), result_file
    print(f"{source}, configured failures {failures}: {state}, {attempt_count} attempt(s)")


def main():
    with tempfile.TemporaryDirectory(prefix="prefect-retry-example-") as temporary:
        directory = Path(temporary)
        shutil.copyfile(Path(__file__).with_name("flows.py"), directory / "flows.py")
        data_dir = directory / "demo-output"
        data_dir.mkdir()

        with socket.socket() as listener:
            listener.bind(("127.0.0.1", 0))
            port = listener.getsockname()[1]
        api = f"http://127.0.0.1:{port}/api"
        environment = {key: value for key, value in os.environ.items() if not key.startswith("PREFECT_")}
        environment.update(
            PREFECT_HOME=str(directory / "prefect-home"),
            PREFECT_API_URL=api,
            PREFECT_SERVER_ANALYTICS_ENABLED="false",
            PREFECT_RUNNER_POLL_FREQUENCY="1",
            PREFECT_FLOW_DEFAULT_RETRIES="3",
            PREFECT_SERVER_DATABASE_CONNECTION_URL=f"sqlite+aiosqlite:///{directory / 'prefect.db'}",
            NO_PROXY="127.0.0.1,localhost",
            no_proxy="127.0.0.1,localhost",
            DEMO_DATA_DIR=str(data_dir),
            DEMO_RETRY_DELAY_SECONDS="1",
        )
        server_command = [
            "-m", "prefect", "server", "start", "--host", "127.0.0.1",
            "--port", str(port), "--no-ui", "--no-scheduler", "--analytics-off",
        ]
        with local_process(server_command, directory, environment, "server.log") as server:
            wait_until(lambda: request_api(f"{api}/health"), server, "local API")
            with local_process(["flows.py"], directory, environment, "runner.log") as runner:
                prefix = f"{api}/deployments/name/replicate-data/replicate"
                reliable = wait_until(
                    lambda: request_api(f"{prefix}-reliable-source"), runner, "reliable deployment"
                )
                unreliable = wait_until(
                    lambda: request_api(f"{prefix}-unreliable-source"), runner, "unreliable deployment"
                )
                assert reliable["flow_id"] == unreliable["flow_id"], (reliable, unreliable)
                assert reliable["id"] != unreliable["id"], (reliable, unreliable)
                assert request_api(f"{api}/flows/{reliable['flow_id']}")["name"] == "replicate-data"
                check_deployment(reliable, "reliable_server", "replicate_data", "0 3 * * *")
                check_deployment(unreliable, "unreliable_server", "replicate_with_retry", "0 4 * * *")
                print("Two separate deployments registered for the same flow.")

                check_run(api, runner, data_dir, reliable, 1, "FAILED", 1, 0)
                check_run(api, runner, data_dir, unreliable, 1, "COMPLETED", 2, 1)
                check_run(api, runner, data_dir, reliable, 0, "COMPLETED", 1, 0)
                check_run(api, runner, data_dir, unreliable, 0, "COMPLETED", 1, 1)
                check_run(api, runner, data_dir, unreliable, 2, "FAILED", 2, 1)


if __name__ == "__main__":
    main()
