# Stream an MLflow trace search to JSON Lines

When a trace search spans multiple pages, use `export_traces.py` to fetch each continuation page and write one trace per line. It uses the MLflow client and keeps the native `info` and `data` fields, including spans by default.

## Run the export

Install the MLflow version used by this example in a virtual environment if it is not already available.

```sh
python -m pip install -r requirements.txt
```

Set `MLFLOW_TRACKING_URI` to the tracking URI you normally use. Replace `12` with your experiment ID and adjust the filter for your data.

```sh
python export_traces.py \
  --experiment-id 12 \
  --filter "tags.cohort = 'included'" \
  --order-by 'timestamp_ms DESC' \
  --page-size 100 > traces.jsonl
```

`--filter` is optional. Repeat `--order-by` to pass additional ordering clauses. `--page-size` controls how many traces each request can return. Use `--metadata-only` if you only need trace metadata and want to skip fetching spans. [MLflow trace filters and ordering](https://mlflow.org/docs/latest/genai/tracing/search-traces/)

Read or project the fields one record at a time. For example, print the trace IDs with Python's standard library.

```sh
python -c 'import json, sys
for line in sys.stdin:
    print(json.loads(line)["info"]["trace_id"])' < traces.jsonl
```

## Pagination behavior

`MlflowClient.search_traces()` returns a page with a `.token`. The script keeps the experiment, filter and ordering fixed and passes that token to the next request. It writes each record with `Trace.to_json()` before requesting the next page. An empty search produces empty stdout. [MLflow client API](https://mlflow.org/docs/latest/api_reference/python_api/mlflow.client.html#mlflow.client.MlflowClient.search_traces)

Pagination depends on the tracking store. For a reproducible export, search a result set that stays fixed during the run. The wrapper reads the live store, so changes during export can affect later pages. A failure during a later request leaves any earlier JSON Lines in the output file, so check the command's exit status before using the file as a complete export.

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
