# Check a Dagster upgrade with an older code location

For a rolling upgrade, move the webserver and daemon together first. Leave the gRPC code location on its existing release until the new host can discover and run the job. Then update the location and its dependencies.

The [Dagster 1.13.34 compatibility suite](https://github.com/dagster-io/dagster/tree/1.13.34/integration_tests/test_suites/backcompat-test-suite) documents the direction as `host >= user code`. A shared major version alone doesn't tell you which side is newer.

## Keep dependencies together inside each environment

These are the two sets used below. Both passed `python -m pip check`.

| Environment | dagster | dagster-webserver | dagster-duckdb |
| --- | --- | --- | --- |
| Host | 1.13.34 | 1.13.34 | 0.29.34 |
| Code location | 1.12.22 | — | 0.28.22 |

The [0.29.34 wheel](https://pypi.org/pypi/dagster-duckdb/0.29.34/json) requires `dagster==1.13.34`, while [0.28.22](https://pypi.org/pypi/dagster-duckdb/0.28.22/json) requires `dagster==1.12.22`. Check each integration's metadata separately. If only the job uses this resource, installing its package on the host is optional. Both environments include it here to make the difference observable.

## Run the check

Use a fresh folder containing [check.py](check.py) and [workload.py](workload.py). These commands use Python 3.12 on macOS or Linux. The check uses a temporary Dagster instance with local storage, two loopback ports and an in-memory DuckDB database. It starts and stops its own processes.

```sh
python3.12 -m venv host
python3.12 -m venv location
host/bin/python -m pip install dagster-webserver==1.13.34 dagster-duckdb==0.29.34
location/bin/python -m pip install dagster==1.12.22 dagster-duckdb==0.28.22
host/bin/python -m pip check
location/bin/python -m pip check
host/bin/python check.py location
```

Look for these lines among the service logs. Each run has its own ID.

```text
Host 1.13.34 0.29.34 (1,)
Queued both runs
Worker <first run ID> SUCCESS ['1.12.22', '0.28.22', 21]
Worker <second run ID> SUCCESS ['1.12.22', '0.28.22', 21]
```

The host runs a small query, discovers the remote job and submits it twice through GraphQL. Both runs must be queued before the daemon starts. The daemon then launches them through the older code location. Each worker writes its package versions and the sum of 1 through 6 to a separate file. The check verifies both results before removing the temporary instance.

## Apply it to another rollout

Substitute the two release sets you plan to deploy in separate fresh environments. Keep the host at least as new as the location. Check the [migration notes](https://docs.dagster.io/migration/upgrading), then test the storage, launcher and a representative job in staging. A custom integration referenced in `dagster.yaml` must load everywhere that reads that instance configuration.

This check passed on macOS with Python 3.12.4 for the versions above. It exercises one local launcher and one integration. It doesn't validate a production storage migration, a custom launcher, an older host with newer code, or every pair of 1.x releases.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
