import json
import os
import time
from pathlib import Path

from prefect import flow, serve
from prefect.deployments.runner import RunnerDeployment
from prefect.runtime import flow_run


@flow(name="replicate-data", retries=0)
def replicate_data(source: str, destination: str = "bq") -> dict[str, str]:
    """Simulate replication to a local file and record each execution attempt."""
    data_dir = Path(os.environ.get("DEMO_DATA_DIR", "demo-output"))
    run_dir = data_dir / str(flow_run.id)
    run_dir.mkdir(parents=True, exist_ok=True)
    attempts_file = run_dir / "attempts.jsonl"
    previous_attempts = (
        attempts_file.read_text(encoding="utf-8").splitlines()
        if attempts_file.exists()
        else []
    )
    attempt = {"source": source, "destination": destination, "time": time.time()}
    with attempts_file.open("a", encoding="utf-8") as file:
        file.write(json.dumps(attempt) + "\n")

    failures_file = data_dir / "failures.json"
    failures = (
        json.loads(failures_file.read_text(encoding="utf-8"))
        if failures_file.exists()
        else {"reliable_server": 1, "unreliable_server": 1}
    )
    if len(previous_attempts) < failures.get(source, 0):
        raise RuntimeError(f"Simulated connection failure for {source}")

    result = {"source": source, "destination": destination, "data": "example record"}
    (run_dir / "result.json").write_text(json.dumps(result) + "\n", encoding="utf-8")
    return result


# Keep the variant at module scope so the runner can import it in a fresh process.
replicate_with_retry = replicate_data.with_options(
    retries=1,
    retry_delay_seconds=int(os.environ.get("DEMO_RETRY_DELAY_SECONDS", "3600")),
)


if __name__ == "__main__":
    reliable = replicate_data.to_deployment(
        name="replicate-reliable-source",
        cron="0 3 * * *",
        parameters={"source": "reliable_server"},
    )
    unreliable = RunnerDeployment.from_entrypoint(
        entrypoint="flows.py:replicate_with_retry",
        name="replicate-unreliable-source",
        cron="0 4 * * *",
        parameters={"source": "unreliable_server"},
    )
    serve(reliable, unreliable)
