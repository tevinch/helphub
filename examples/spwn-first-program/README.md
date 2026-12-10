# Run a first SPWN program

You can write a `.spwn` file in any plain-text editor. This example uses Node.js and the same WebAssembly compiler that powers the project's online playground. It prints the result and builds a Geometry Dash block locally.

1. Open [run.mjs](./run.mjs) and [hello.spwn](./hello.spwn). Use **Download raw file** on each GitHub file page and put both files in the same folder.
2. Save the two official compiler files into that folder using their original names. You can right-click each link and choose **Save Link As**. [spwn_web.js](https://spu7nix.net/spwn/try/pkg/spwn_web.js) · [spwn_web_bg.wasm](https://spu7nix.net/spwn/try/pkg/spwn_web_bg.wasm)
3. Open a terminal in the folder. Run `node run.mjs hello.spwn` with Node.js 18 or newer. If the `node` command is missing, install the LTS version, reopen the terminal, and try again. [Node.js downloads](https://nodejs.org/en/download)

The program reads as follows.

```spwn
extract obj_props
$.print("First SPWN build")
$.print(4 * 3)
$.add(obj { OBJ_ID: 1, X: 30, Y: 60 })
```

You should see `First SPWN build`, `12`, and a `Level objects` line. The property pairs `1,1`, `2,30`, and `3,60` describe a block with ID 1 at (30, 60). Change `4 * 3` to `7 * 3` and `X: 30` to `X: 90`, save, then run the same command. The output will show `21` and `2,90`. The example leaves the level string in the terminal, so you can experiment without opening the game or writing to its save.

The runner checks each local compiler file's SHA-256 before loading it. Once you have the four files, you can run the example offline. Checked with Node.js 18.20.4 and 24.22.3. [SPWN project and native compiler](https://github.com/Spu7Nix/SPWN-language)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
