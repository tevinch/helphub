# Different retry policies for two Prefect deployments

Serve two schedules for the same flow with one retry on the unreliable source and zero retries on the reliable source. Both deployments keep the same flow name, source-specific parameters, and shared replication function.

## Configure the deployments

Keep `replicate_data` and its `with_options()` variant at module scope. The runner can then import the selected flow object when it starts a run.

```python
replicate_with_retry = replicate_data.with_options(
    retries=1, retry_delay_seconds=3600
)

unreliable = RunnerDeployment.from_entrypoint(
    entrypoint="flows.py:replicate_with_retry",
    name="replicate-unreliable-source",
    cron="0 4 * * *",
    parameters={"source": "unreliable_server"},
)
```

Use `replicate_data.to_deployment(...)` for the reliable source. Its explicit `retries=0` takes precedence over any default retries in the active profile. `replicate_with_retry.to_deployment(...)` derives a file entrypoint from the underlying function name, which still points to `replicate_data`. The explicit entrypoint selects the variant by name and leaves retry policy on the flow object. [Prefect entrypoint reference](https://reference.prefect.io/prefect/deployments/runner/#prefect.deployments.runner.RunnerDeployment.from_entrypoint)

See [`flows.py`](flows.py) for both schedules and the call to `serve()`. Run `python flows.py` from the example directory with your chosen Prefect API already running. Keep `serve()` under the `__main__` guard so that importing either flow object does not start a runner. The runner pauses these schedules by default when it shuts down. In an existing project, carry over each deployment's schedule configuration, including any timezone, slug, or per-schedule parameters. [Serving flows locally](https://www.prefect.io/docs/v3/how-to-guides/deployment_infra/run-flows-in-local-processes)

The example writes JSON to `demo-output` and uses `bq` as a sample destination name. It does not connect to BigQuery or either source. For the sample parameters, the first attempt of each run fails intentionally. The retrying deployment then writes its result. For a quick local run, set `DEMO_RETRY_DELAY_SECONDS=1`. A real flow retry re-enters the flow body, so make any work done before a failure safe to repeat.

## Verify locally

From this directory on macOS or Linux, install the pinned release in a virtual environment and run the check.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python verify.py
```

The check starts its own localhost API and runner with a temporary database. It verifies the two registered deployment entrypoints, their source defaults and schedules, and their shared flow ID. It triggers real runs through the API and checks the final states, attempt records, retry delay, and output files. It also checks first-attempt success on each deployment and that the retrying deployment stops after its one allowed retry. Verified with Prefect 3.9.9 and Python 3.12.4 on macOS.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
