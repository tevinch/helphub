# One Ratatui screen for a terminal and a browser

Keep the view and its state independent of the backend. In this example, both programs call `Screen::draw(&mut Frame)` and `Screen::apply(Change)` in [screen.rs](src/screen.rs). Only [main.rs](src/main.rs) knows how to start the runtime and translate key events. Both targets use Ratatui 0.30.1, the version compatible with Ratzilla 0.3.1.

## Run the terminal version

From this example directory, run `cargo run --locked`. Press **j** twice and **k** once. The count goes from 0 to 1 to 2 and back to 1. Press **q** to return to the shell.

## Run the browser version

Install [Trunk](https://trunkrs.dev/) and the WebAssembly target. Run these commands in the same directory.

```sh
rustup target add wasm32-unknown-unknown
trunk serve --locked
```

Open the local address printed by Trunk and click inside the rendered grid to focus it. The same **j**, **j**, **k** sequence changes the same widget. The two processes each have their own state. Close the tab when finished.

## Apply the split to an existing screen

Move the application's layout, widgets and domain state into the shared module. Translate each host's keyboard or button events into application actions before updating the state. Keep blocking reads, terminal setup, filesystem access and browser callbacks in their respective entry points. The Cargo target sections keep native terminal dependencies out of the WebAssembly build. If your existing app uses a different Ratatui version, align the versions first so that both entry points pass the same `Frame` type.

[Native terminal setup](https://docs.rs/ratatui/0.30.1/ratatui/fn.run.html) · [Ratzilla 0.3.1 example](https://github.com/ratatui/ratzilla/tree/v0.3.1)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
