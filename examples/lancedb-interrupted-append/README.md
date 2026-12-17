# What survives an interrupted LanceDB append?

Two writers start with the same table at version 1. One streams batches of IDs 5–16. After the first eight IDs, the input pauses. The other writer appends IDs 1–4 and commits version 2. What does a new reader see if the stream now fails?

On LanceDB Embedded 0.42.1 with local storage, the successful append stayed visible. The failed stream raised `RuntimeError` and added no version. This held for two threads sharing a handle and for two independently opened handles.

| Stream outcome | Fresh reader | IDs in the table |
|---|---|---|
| Still paused after the other writer commits | v2 | 0–4 |
| Finishes normally | v3 | 0–16 |
| Source raises after four batches | v2 | 0–4 |
| Submit a fresh copy after confirming the failure | v3 | 0–16 |

## Run the check

Use a fresh Python 3.12 environment with the [check script](check.py).

```sh
python -m pip install lancedb==0.42.1 pyarrow==26.0.1
python check.py
```

Each case creates its own temporary database. The test checks that the slow call is still pending and a file of at least 1 MiB exists in that directory. Only the stream supplies large binary payloads. This ensures the test reaches local storage before the intentional input failure. The file size may vary. If another runtime buffers everything in memory, the check fails at that point.

The script checks every ID and its payload, row counts and the exact version history. It compares a newly opened table with a third handle after calling `checkout_latest()`. In these runs, that handle still reported v1 before refresh. See [read consistency](https://github.com/lancedb/lancedb/blob/v0.42.1/docs/web/tables/consistency.mdx).

## Why data on disk can still be invisible

[LanceDB stages the partition writes](https://github.com/lancedb/lancedb/blob/v0.42.1/rust/lancedb/src/table/datafusion/insert.rs#L248-L276) and commits the combined transaction after the partitions succeed. [Lance 15.0.0 checks intervening transactions](https://github.com/lance-format/lance/blob/v15.0.0/rust/lance-table-runtime/src/commit/transaction.rs#L413-L510) and can rebase compatible changes onto the newer state. That is different from asking a caller to resend the input. [Python's `retries` option](https://github.com/lancedb/lancedb/blob/v0.42.1/python/python/lancedb/table.py#L5733-L5736) applies to remote calls.

This test controls the order of events without counting internal retries. It covers a local input failure before commit. It does not test process crashes, cleanup of staged files, object stores or a lost response after commit. A blind retry after an ambiguous error could duplicate rows. Here the fresh input is sent only after the known source error and verification of the committed data.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
