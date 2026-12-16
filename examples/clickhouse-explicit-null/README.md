# Clearing a value in CoalescingMergeTree

When a patch says `city = NULL`, you may want to delete the previous city. [CoalescingMergeTree](https://clickhouse.com/docs/engines/table-engines/mergetree-family/coalescingmergetree) keeps the last non-null value for each column. A bare SQL null would bring back London.

## Keep the original data types

If you have dates, numbers and booleans, [typed.sql](typed.sql) uses the same rule for all four types, including strings. Add one `Nullable(Bool)` flag per field that can be cleared. You can also apply this to an existing nullable column. A missing flag reads as false in the view.

| Intent | Value sent | Clear flag sent |
| --- | --- | --- |
| Keep | `NULL` | `NULL` |
| Clear | `NULL` | `true` |
| Set | Actual value | `false` |

Read through a view over `FINAL`, for example `if(score_clear, NULL, score) AS current_score`. Always write the flag with its field. If a writer sends a value alone after a clear, that value stays hidden. The old value can still be present in the underlying table. This is a logical clear and provides no data erasure. Keep writes for the same key in order.

```sh
clickhouse local --tmp --queries-file typed.sql
```

In ClickHouse Local 26.11.22.26, changing just the name after a clear kept the other four fields null. Setting them again returned an empty string, false, zero and 1970-01-01. The same checks passed with forced merges in a separate scratch run.

## Alternative for a string field

For a string field, reserve SQL null for an omitted field and use a one-byte prefix for every supplied string. This makes the empty stored string available to mean “clear”.

| Incoming field | Stored patch | Result after reading |
| --- | --- | --- |
| Omitted | `NULL` | Previous value, or null if none |
| Explicit null | `''` | SQL null |
| Empty string | `'='` | Empty string |
| Literal `=Port` | `'==Port'` | `'=Port'` |

## Write and read

Preserve field presence before normalizing the input. Once a parser turns both omission and explicit null into the same value, the table cannot recover the distinction. For a full replacement, set every presence flag, including for fields you want to clear.

```sql
-- has_city is 0 or 1. city is Nullable(String).
if(has_city, ifNull(concat('=', city), ''), NULL) AS city_patch
```

Use the same convention on **every** write, including the initial load. Use a fresh column or table if existing strings are unencoded. Decode the coalesced row in a view so readers see ordinary nullable values.

```sql
SELECT id, substring(nullIf(city_patch, ''), 2) AS city
FROM people_patches FINAL;
```

Remove the prefix only after testing for the clear marker. Doing it in the opposite order loses genuine empty strings.

## Try it locally

Run each file in a fresh [ClickHouse Local](https://clickhouse.com/docs/operations/utilities/clickhouse-local) process with no persistent path.

```sh
clickhouse local --tmp --queries-file example.sql
```

[example.sql](example.sql) writes the initial rows and two partial updates. Here is the first result.

```json
{"id":1,"name":"John","city":null}
{"id":2,"name":"Lee","city":"York"}
```

It then changes only John's name, checks that the city stays null, sets a real empty string for Lee and tests full replacements. Each check returns zero on success and raises an exception for wrong values.

The optional [batch check](batches.sql) generates ten million rows and three overlapping batches of two million changes. It uses local disk, CPU and memory.

```sh
clickhouse local --tmp --max_threads 4 --queries-file batches.sql
```

## Results

With ClickHouse Local 26.11.20.21, the clear batch returned 10,000,000 people and 2,000,000 null cities. The next batch restored a million cities to Leeds and set another million to the empty string. All eight million untouched rows kept their original names and cities. The two-row example also passed when I forced a part merge before each check.

## When to use it

Use this when inserts for the same key arrive in the intended order. Keep each key in one partition and on one shard. Consolidate repeated changes for a key within a batch before loading it. A late retry can overwrite newer data. If event versions determine precedence, use an explicitly versioned design instead. A logical clear also leaves older values in historical parts until cleanup.

Two million distinct keys out of ten million is 20%. The [lightweight update guidance](https://clickhouse.com/docs/sql-reference/statements/update) targets up to about 10%. Try the insert approach with your real row widths and query mix. Compare ingest time, pending merges and read latency with `FINAL`. A local correctness check cannot establish cluster performance.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
