# Apply Toasty migrations from a separate binary

Put the migration entry point in its own Rust executable. The API can start without touching the schema, and a single deployment step can open the database, run checks and report what changed.

[The command](src/main.rs) embeds two small SQLite migrations using Toasty 0.12.0. It accepts only `apply`, uses the fixed file `notes-demo.sqlite` in the working directory and returns a nonzero status on failure.

## Try it in a disposable directory

With stable Rust and Python 3, run `python3 verify.py -v` from this directory. It builds the binary, then runs it outside the source tree in temporary directories. The checks inspect the actual table, index and migration history, preserve a note between runs and test a conflicting schema.

To see the counts yourself in a fresh directory, use a POSIX shell with Cargo's default target directory.

```sh
cargo build --locked
binary="$PWD/target/debug/migrate-notes"
work=$(mktemp -d) && (
  cd "$work" && "$binary" apply && "$binary" apply
)
```

The first run prints `applied=2 skipped=0`. The second prints `applied=0 skipped=2`. SQLite keeps the history in `__toasty_migrations`.

## Use an existing migration history

Keep [generating migrations](https://tokio-rs.github.io/toasty/0.12.0/guide/schema-management.html) in the package that owns the models. Use its reviewed SQL and history in place of the demo files. If the command is in a sibling crate, supply the path relative to **that crate's Cargo.toml**, for example `toasty::embed_migrations!("../api/toasty")`.

Rebuild the binary when the history or SQL changes. Put your application checks before the connection, then pass your own configured `Db` to `MIGRATIONS.apply(&db).await?`. Use the matching driver feature and SQL dialect. The example covers applying pending migrations. Schedule one runner at a time since skipping recorded IDs does not coordinate concurrent processes.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
