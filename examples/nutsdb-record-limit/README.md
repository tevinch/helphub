# Replace a cache entry at the NutsDB record limit

For a key/value bucket, NutsDB v1.2.0 checks the database’s record count plus the writing transaction’s net change when it commits. Inserting a new key increases the count by one. Overwriting an existing key keeps it level. Deleting an existing key frees one place. The application chooses which cached value to discard.

The runnable example is a dedicated key/value cache whose entries have increasing sequence numbers. Each key is an unsigned 64-bit number encoded in big-endian order, so NutsDB’s lexicographically smallest key is the oldest. Existing keys can be updated without changing their position in the queue.

When an unseen key is admitted at capacity, the example gets the oldest key with `tx.GetMinKey("cache")`, deletes it and inserts the new key in the same write transaction. If commit fails, the replacement is rolled back. It reads `db.RecordCount` under the write lock and uses the same positive capacity for `MaxWriteRecordCount`. The stored keys carry their order across restarts. New sequence numbers must increase. The example rejects an out-of-order new key.

This example uses a dedicated database with one bucket of persistent entries. If your existing keys are filenames, hashes or arbitrary IDs, the minimum key gives alphabetical order. For FIFO with those keys, the application needs to track insertion order separately. If several buckets share the database, they share the cap and the application also needs to decide which bucket can give up a record. An application exposing only the NutsDB options would need to implement retention in its write path.

The `.dat` numbers identify physical log segments. Compaction can reclaim space while retaining all live records. An automatic retention policy cannot be inferred from a change in segment numbers. Leave the segment files under NutsDB’s control.

## Run the example

With Go installed, run `go run .` in this directory. The program creates a temporary database with a capacity of two, observes an ordinary third insert fail, updates the oldest key and admits further keys. It checks the cache contents after repeated evictions and reopens the database before the final admission.

```text
A plain insert at capacity hit the record limit.
FIFO evicted 9, then 10, then 11 after reopening. Keys 12 and 13 remain.
```

The [commit and key/value counting implementation](https://github.com/nutsdb/nutsdb/blob/v1.2.0/tx.go) and the [database options](https://github.com/nutsdb/nutsdb/blob/v1.2.0/docs/user_guides/options.md) document the behavior used here.

## Optional coffee

If this example helped with your cache and you’d like to buy me a coffee, thank you. It’s entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
