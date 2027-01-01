# Read a Tokio file into an allocator-backed vector

In [Tokio 1.55.1](https://docs.rs/tokio/1.55.1/tokio/io/trait.AsyncReadExt.html#method.read_to_end), `read_to_end` takes `&mut Vec<u8>`. The omitted allocator is `Global`. For a different allocator, let Tokio fill a reusable byte slice and append the initialized part to your own vector.

Copy [append_to_end](src/lib.rs) into your project. With the allocator and file path from [the question](https://github.com/tokio-rs/tokio/issues/9015), the call site becomes

```rust
let mut file = tokio::fs::File::open(db_uri).await?;
let mut bytes = Vec::new_in(SqliteAlloc);
append_to_end(&mut file, &mut bytes).await?;
bytes.try_reserve(20).map_err(std::io::Error::other)?;
Self::new_from_sqlite_bytes(bytes).await
```

If you already have a capacity estimate, keep your `Vec::with_capacity_in` instead. The loop reads to EOF even when the estimate is stale. Reserving 20 **after** the read leaves at least that much spare capacity without adding 20 bytes to the data. Only the bytes below `len()` are initialized.

The scratch space is 8 KiB per running read and each chunk gets copied once into the destination. The destination still needs room for the entire input. For an input without a known bound, impose a size limit before accumulating it. Use a finite file or a reader that reaches EOF.

The helper appends, retries interrupted reads, and returns the number of bytes added. If reading or growing the vector fails, earlier chunks remain. A failed reservation may already have consumed the current chunk from the reader. Propagate the error before handing the bytes to the consumer.

## Check it

Run `cargo +nightly test --locked` here. Tested on macOS with rustc 1.101.0-nightly (7189d39d9) and Tokio 1.55.1. Use a toolchain with the standard allocator API available. On older Rust releases the API may require a feature gate.

The tests read a real multi-chunk binary through `tokio::fs::File` and compare all bytes with an independent read. They also check short reads, interrupted I/O, errors, existing content, repeated EOF and the 20 spare bytes. The consumer takes a `Vec<u8, System>` by value, so a fallback to `Global` would fail to type-check. Your SQLite allocator and database loader stay application-specific.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
