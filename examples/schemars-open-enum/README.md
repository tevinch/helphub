# Publish known color names and allow future strings

Use [a Schemars transform](https://graham.cool/schemars/deriving/attributes/#transform) on a fieldless enum when you want an output schema to list today's values and still accept a new spelling tomorrow. [Rust's `#[non_exhaustive]`](https://doc.rust-lang.org/reference/attributes/type_system.html#the-non_exhaustive-attribute) affects matching in downstream crates. It doesn't tell a JSON reader how to handle a new string.

[The example](main.rs) uses `#[serde(rename_all = "lowercase")]` and `#[schemars(transform = open_string_enum)]`. It takes the names from the generated schema, so the transform has no second list of strings to maintain. It moves the existing `enum` into the first branch and leaves the title, description and string type in place.

```json
{
  "type": "string",
  "anyOf": [
    { "enum": ["red", "green", "blue"] },
    { "type": "string" }
  ]
}
```

That fragment validates exactly like `{"type":"string"}`. The list documents the known values for tools that can use it. `"red"` matches both branches, which is why [`anyOf` works here](https://json-schema.org/understanding-json-schema/reference/combining#anyOf) and `oneOf` would reject it. `"violet"` matches just the second. Keeping the original top-level `enum` would still reject it.

## Try it

With Rust and Cargo installed, run these commands in this directory.

```sh
cargo run --locked
cargo test --locked
```

The program prints the full Draft 2020-12 output schema. The tests compare the names with the actual serialized variants, inspect a nested `$ref` and check that the Rust reader still rejects `"violet"`. Checked with Schemars 1.2.3.

The transform is an explicit choice for this plain string enum. A type-level transform also runs when you generate an input schema for that type. Keep a strict input type separate if the server accepts only known names. If a client must read a future value, give it a real fallback, such as receiving the field as a `String` and handling unfamiliar values in the application.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
