"""Run from a disposable host environment with the location venv as argument."""
import json
import os
import signal
import socket
import subprocess
import sys
import tempfile
import time
from contextlib import ExitStack, contextmanager
from importlib.metadata import version
from pathlib import Path

from dagster_duckdb import DuckDBResource
from dagster_graphql import DagsterGraphQLClient


def port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


@contextmanager
def service(home, executable, *args, listen=None):
    env = dict(os.environ, DAGSTER_HOME=str(home), HOME=str(home),
               PYTHONDONTWRITEBYTECODE="1", NO_PROXY="127.0.0.1,localhost")
    proc = subprocess.Popen([executable, *args], env=env, cwd=home, start_new_session=True)
    try:
        if listen:
            for _ in range(180):
                if proc.poll() is not None:
                    raise RuntimeError(f"{executable.name} stopped during startup")
                try:
                    with socket.create_connection(("127.0.0.1", listen), timeout=1):
                        break
                except OSError:
                    time.sleep(0.5)
            else:
                raise TimeoutError(executable.name)
        yield proc
    finally:
        if proc.poll() is None:
            os.killpg(proc.pid, signal.SIGTERM)
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                os.killpg(proc.pid, signal.SIGKILL)
                proc.wait()


def main():
    host = Path(sys.prefix) / "bin"
    location = Path(sys.argv[1]).resolve() / "bin"
    workload = Path(__file__).resolve().with_name("workload.py")
    if host.resolve() == location:
        raise ValueError("Use different environments for the host and location")
    with DuckDBResource(database=":memory:").get_connection() as db:
        print("Host", version("dagster"), version("dagster-duckdb"),
              db.execute("select 1").fetchone())
    expected = json.loads(subprocess.check_output([
        location / "python", "-c",
        "import json, importlib.metadata as m; "
        "print(json.dumps([m.version('dagster'), m.version('dagster-duckdb')]))"
    ]))
    with tempfile.TemporaryDirectory() as tmp, ExitStack() as services:
        home = Path(tmp)
        (home / "dagster.yaml").write_text(
            "telemetry:\n  enabled: false\n"
            "run_coordinator:\n  module: dagster.core.run_coordinator\n"
            "  class: QueuedRunCoordinator\n"
        )
        grpc = port()
        (home / "workspace.yaml").write_text(
            f"load_from:\n  - grpc_server:\n      host: 127.0.0.1\n"
            f"      port: {grpc}\n      location_name: older\n"
        )
        services.enter_context(service(
            home, location / "dagster", "api", "grpc", "-h", "127.0.0.1",
            "-p", str(grpc), "-f", str(workload), listen=grpc
        ))
        web = port()
        services.enter_context(service(
            home, host / "dagster-webserver", "-h", "127.0.0.1", "-p", str(web),
            "-w", "workspace.yaml", listen=web
        ))
        client = DagsterGraphQLClient("127.0.0.1", port_number=web, timeout=30)
        ids = [client.submit_job_execution("total_job") for _ in range(2)]
        if len(set(ids)) != 2 or any(client.get_run_status(i).name != "QUEUED" for i in ids):
            raise RuntimeError("Expected two distinct queued runs before daemon startup")
        print("Queued both runs")
        daemon = services.enter_context(service(
            home, host / "dagster-daemon", "run", "-w", "workspace.yaml"
        ))
        for run_id in ids:
            for _ in range(180):
                status = client.get_run_status(run_id).name
                if status == "SUCCESS":
                    break
                if status in {"FAILURE", "CANCELED"} or daemon.poll() is not None:
                    raise RuntimeError(f"Unexpected daemon or run state: {status}")
                time.sleep(1)
            else:
                raise TimeoutError(run_id)
            result = json.loads((home / (run_id + ".json")).read_text())
            if result != [*expected, 21]:
                raise ValueError(result)
            print("Worker", run_id, status, result)


if __name__ == "__main__":
    main()
