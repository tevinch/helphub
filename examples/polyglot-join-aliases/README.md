# Alias both sides of a join in polyglot-sql

`join("tenantdb.discussions d", ...)` puts the alias inside the table name. Keep the name separate and attach the alias to the table node after `build()`, before generating TiDB SQL.

In [src/main.rs](src/main.rs), the call site is:

```rust
let ast = with_aliases(query(), &[
    ("tenantdb.discussions", "d"),
    ("tenantdb.posts", "p"),
])?;
let sql = generate(&ast, DialectType::TiDB)?;
```

Use the regular `join` and `left_join` methods in `query()`. Write the projections and conditions using `d` and `p` as usual. Each right-hand side lives in `Select.joins[i].this`. The helper checks the number and order of the expected tables, then sets `TableRef.alias` and `alias_explicit_as` on each one.

## Check the result

From this directory with Rust, Cargo and Python 3:

```sh
cargo test --locked
cargo run --locked
python3 verify.py
```

The executable renders SQL and parses it again with the TiDB dialect. The Rust tests check that a reordered list is rejected and the existing clauses are preserved. The [row check](verify.py) runs the generated query against in-memory SQLite using a shared subset of SQL. It checks an unmatched inner join, a hidden resource, and a discussion whose only post was deleted. That discussion must survive the left join with a null post ID. Adding a live post and rerunning must then return the new ID. Removing the discussion alias makes the query fail.

The example uses [polyglot-sql 0.14.12](https://crates.io/crates/polyglot-sql/0.14.12), with the `builder` and `dialect-tidb` features. The database check exercises row semantics on SQLite. Test on your TiDB version before deploying. Keep names and distinct simple aliases in code. The helper is for plain joined tables in a single SELECT. It does not rename columns, detect name collisions or handle subqueries.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
