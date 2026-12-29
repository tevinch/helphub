# Set one column to SQL NULL in a Bun update

A nullable PostgreSQL column can have a non-null default. In that case, resetting the column to its default and clearing it produce different data. Bun 1.3.0 lets you ask for the latter on an individual column with [UpdateQuery.Value](https://bun.uptrace.dev/guide/query-update.html).

```go
_, err := db.NewUpdate().
    Model(book).
    Column("title", "subtitle").
    Value("subtitle", "NULL").
    WherePK().
    Exec(ctx)
```

Use the database column name and keep it in the update list. The second argument is a SQL expression. Use the fixed string `"NULL"` for an explicit clear. For ordinary input, bind a value with `Value("subtitle", "?", text)`. Check the error from `Exec`, since an explicit clear can fail on a `NOT NULL` column.

## Compare the four statements

With Go 1.24 or later, run `go run .` and `go test -v .` here. Both commands use the PostgreSQL dialect to render queries locally without a database connection. The example updates the title on book 7 and leaves its notes alone.

| Update with a nil subtitle | SQL for subtitle | Result starting from `keep` with a default of `fallback` |
| --- | --- | --- |
| Struct | `DEFAULT` | `fallback` |
| Struct + explicit clear | `NULL` | null |
| Struct + `OmitZero()` | no assignment | `keep` |
| Struct + `OmitZero()` + explicit clear | `NULL` | null |

If nil can also mean “leave unchanged”, track whether the caller actually requested a clear. Add the override only in that branch. This example covers one struct and a normal writable column in PostgreSQL.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
