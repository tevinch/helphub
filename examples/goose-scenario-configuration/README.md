# Pass command-line settings to a Goose transaction

Create the settings while parsing your program's flags. Then give the scenario a transaction built with those settings. Goose 0.19.2's `Transaction::new` takes a callable that can capture values. Cloning the settings reference inside that callable lets each invocation own the reference for its async work.

```rust
let settings = Arc::new(settings);
let run: TransactionFunction = Arc::new(move |user| {
    let settings = Arc::clone(&settings);
    Box::pin(async move {
        let path = settings.path("/primary");
        user.get(&path).await?.discard_body().await?;
        Ok(())
    })
});
let transaction = Transaction::new(run);
```

Register the transaction with `scenario!(...).register_transaction(transaction)`. Each scenario can construct its own transaction with its own settings. Keep mutable data that differs between individual users in `GooseUser::set_session_data`. [Transaction constructor](https://docs.rs/goose/0.19.2/goose/goose/struct.Transaction.html#method.new) · [User session data](https://docs.rs/goose/0.19.2/goose/goose/struct.GooseUser.html#method.set_session_data)

The sample combines its own flags with `--host`, `--users`, `--iterations`, and `--quiet` and passes those values into `GooseAttack::initialize_with_config`. It accepts an explicit numeric HTTP loopback address and port, runs one user for one iteration, and disables controllers, proxies, and redirects. To use Goose's full set of CLI options in your own program, follow the documented `#[command(flatten)]` pattern for `GooseConfiguration` with the same transaction factory. [Goose custom run-time options](https://www.goose.rs/getting-started/custom.html)

## Run the example

```sh
cargo build --locked
python3 verify.py target/debug/goose-scenario-configuration
```

On Windows, pass the path ending in `.exe`. The verification starts a temporary local HTTP server and checks the requests it actually receives. With no application flags, it receives `GET /primary`. With `--variant compact --include-extra`, it receives `GET /primary?variant=compact` followed by `GET /extra?variant=compact`.

## Optional coffee

If this saved you some time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
