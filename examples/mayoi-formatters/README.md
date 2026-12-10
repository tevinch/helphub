# Format Python with Ruff and JavaScript or TypeScript with Oxfmt in Mayoi

Mayoi’s `formatters` preference selects a formatter registered by a plugin. The small [paired-formatters](paired-formatters/) plugin here registers Ruff for Python and Oxfmt for JavaScript and TypeScript. Each formatter reads the open document from standard input and receives its real filename so it can use the project’s configuration.

## Setup

1. Install Ruff and Oxfmt. For example, with the project's Python environment active, run `python -m pip install ruff`. In a JavaScript project run `npm install --save-dev oxfmt` with a supported Node version.
2. Place the `paired-formatters` folder, including `plugin.json` and `main.js`, under `~/.mayoi/plugins/`. Alternatively, keep this example on disk and run `mayoi plugin dev /absolute/path/to/paired-formatters`. Run **Plugins → Reload Plugins** if Mayoi was already open.
3. In **File → Open Settings (JSON)**, merge the following into the existing object. Replace the two executable paths with yours. For a Python virtual environment, use the path printed by `command -v ruff` with that environment active. On macOS and Linux, a project-local Oxfmt is usually `node_modules/.bin/oxfmt` inside the project. Node must also be available to the editor.

```json
{
  "plugins": {
    "paired-formatters": {
      "enabled": true,
      "ruffPath": "/absolute/path/to/ruff",
      "oxfmtPath": "/absolute/path/to/project/node_modules/.bin/oxfmt"
    }
  },
  "formatters": {
    "python": "paired-formatters.ruff",
    "javascript": "paired-formatters.oxfmt",
    "typescript": "paired-formatters.oxfmt"
  },
  "formatOnSave": { "python": true, "javascript": true, "typescript": true }
}
```

If both executable names are already on Mayoi's PATH, omit `ruffPath` and `oxfmtPath`. To select formatters only for this project, move the `formatters` and `formatOnSave` entries into **File → Open Folder Settings (JSON)**.

## Check the result

Open a Python file in the project and choose **Selection → Format Document**. With `quote-style = "single"` under `[tool.ruff.format]` in `pyproject.toml`, Ruff changes `answer=  "blue"` to `answer = 'blue'`. For JavaScript or TypeScript, set `{"singleQuote":true,"semi":false}` in `.oxfmtrc.json`. Oxfmt changes `const answer=  "blue";` to `const answer = 'blue'`.

On Mayoi 0.23.11 for macOS, Format Document produced these results with Ruff 0.17.6 and Oxfmt 0.82.0. A manual save also formatted a changed buffer with `formatOnSave` enabled. Invalid Python and TypeScript inputs stayed intact on formatter errors. Mayoi skips formatting on auto-save and gives the formatter up to 1.5 seconds on a manual save. Use **Format Document** to try the same formatter directly.

[Mayoi formatter API](https://github.com/sorrycc/Mayoi/blob/v0.23.11/docs/PLUGINS.md#formatters) · [Mayoi save settings](https://github.com/sorrycc/Mayoi/blob/v0.23.11/docs/SETTINGS.md#plugins)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
