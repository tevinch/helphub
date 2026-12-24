# Choose the error label for an Anyhow CLI

Rust adds `Error: ` when `main` returns `Err`. To print your own label, let `run()` return `anyhow::Result<()>` and let `main` handle the error and return an `ExitCode`.

```rust
use std::process::ExitCode;

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            let label = "Unable to continue";
            eprintln!("{label}: {err:#}");
            ExitCode::FAILURE
        }
    }
}
```

Use the translation for the active locale as `label`. The example uses English for the label and the context added in `run()`. An operating system error in the cause chain can supply its own text.

For a string value, `err.to_string()` or `format!("{err}")` gives the outer message. `format!("{err:#}")` also includes the causes. The example uses `{err:#}` to keep the file error visible. See [Anyhow's display formats](https://docs.rs/anyhow/1.0.105/anyhow/struct.Error.html#display-representations) and [Rust's `Termination` trait](https://doc.rust-lang.org/std/process/trait.Termination.html).

## Run the example

Run these commands from this directory. The successful command prints `Report ready.` and exits with status zero.

```sh
cargo run --locked --quiet --bin localized-errors -- sample.txt
```

Pass a nonexistent file to both entry points. The first prints `Error: ` and the second prints `Unable to continue: `, followed by the file context and its cause. Both report the failure on stderr and exit with a nonzero status.

```sh
cargo run --locked --quiet --bin result-main -- missing-for-example.txt
cargo run --locked --quiet --bin localized-errors -- missing-for-example.txt
```

Both entry points use the same [`run()`](src/lib.rs). `cargo test --locked` launches each built CLI and checks stdout, stderr, exit status, the missing file cause and the missing argument message. The example was checked with Anyhow 1.0.105 and Rust 1.98.1 on macOS.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
