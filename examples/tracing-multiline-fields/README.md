# Keep multiline diagnostics and event fields separate

A diagnostic that ends with a newline can leave a comma and the next field stranded on a line of their own. This example uses [`FormatEvent`](https://docs.rs/tracing-subscriber/0.3.24/tracing_subscriber/fmt/trait.FormatEvent.html) to print the message as a block, followed by one named field per line.

```text
   0.000646583s DEBUG render::validation
  Checks enabled
    - Objects
    - Threads
    id: CHECKS
    layers: ["core", "surface"]
    at main.rs:28
    in frame index=7
```

## Compare the two layouts

Use Rust and Cargo in this directory. Both runs emit the same four events with sample data, so no graphics driver is required. The elapsed times will differ.

```sh
cargo run --locked -- --pretty
cargo run --locked
cargo run --locked -- --no-location
cargo test --locked
```

[The process tests](tests/layout.rs) compare the output with stock Pretty, exercise CRLF, a blank line, a trailing newline, a multiline field, a late `message`, and a separate event with no message. They also check that the span stays on the two events inside it, TRACE stays filtered out and source locations can be turned off.

## Use the formatter

Copy [multiline.rs](multiline.rs) next to your Rust entry point. With the dependencies in [Cargo.toml](Cargo.toml), a standalone program can install it this way.

```rust
mod multiline;

fn main() {
    tracing_subscriber::fmt()
        .with_ansi(false)
        .with_max_level(tracing::Level::DEBUG)
        .event_format(multiline::Multiline::new(true))
        .init();

    tracing::debug!(id = "CHECKS", "Checks enabled\n  - Objects\n  - Threads\n");
}
```

For an existing subscriber, change the formatter on your current `fmt` layer and keep its writer and filter. Only initialize the subscriber once. Pass `false` to `Multiline::new` to omit file and line.

[Pretty in 0.3.24](https://github.com/tokio-rs/tracing/blob/tracing-subscriber-0.3.24/tracing-subscriber/src/fmt/format/pretty.rs#L252-L254) uses its own visitor for an event. Changing `fmt_fields` alone leaves that path in place. This formatter calls `event.record` once and separates `message` from the other values before writing anything. That also handles an event where a named field appears first.

This is a plain-text layout for native tracing events. It uses uptime, level, target, optional location and the active span path. It buffers each event's field text and escapes control characters after splitting lines. A field recorded with `?value` keeps its Debug representation. Use a string field or `%value` when you want actual line breaks. Tested with tracing 0.1.45 and tracing-subscriber 0.3.24.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
