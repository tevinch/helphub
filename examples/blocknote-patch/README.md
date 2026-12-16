# Highlight patches in BlockNote

Select **Diff / Patch** in a code block to see removed and added lines in different colors. Use **Shell** for Bash. Existing JavaScript blocks still use the same picker.

## Try it

Use Node 24 in this directory.

```sh
npm install --ignore-scripts
npx playwright install chromium
npm run build
npm test
npx vite preview
```

Open the preview URL. In the first code block, choose **Plain Text** and then **Diff / Patch**. Change the added line, click **Save in this tab** and reload. The selection, colors and edit should survive. The button stores this sample in session storage for the current tab. A new browser session starts with the original sample.

## Add it to an existing editor

1. Use [languages.js](languages.js) to extend `codeBlockOptions.supportedLanguages` with `diff`. Keep BlockNote's other entries. The Shell entry already has the ID `shellscript` and includes the alias `bash`.
2. Pass the same options to `createCodeBlockSpec` and to any code that builds an alias lookup table. For stored data, normalize `patch` to `diff` and `bash` to `shellscript` before rendering. Keep any guard for unknown languages. This demo handles top-level code blocks and falls back to plain text for an unknown ID.
3. Register the custom `SyntaxHighlightingExtension` once in place of the stock highlighter. The dropdown controls the language ID. The highlighter needs access to the matching Shiki grammar. [main.js](main.js) shows where the schema and extension go.

The example uses the full Shiki distribution with GitHub light and dark themes. This adds build output, including lazy chunks for other languages. If you ship a custom Shiki bundle, include the diff grammar alongside the grammars your app already uses. See [BlockNote's code block guide](https://www.blocknotejs.org/docs/features/blocks/code-blocks).

## Verification

The [browser check](check.mjs) compares the actual computed colors of added and deleted lines, checks Shell tokens, switches languages and edits the patch. It reloads the saved document and compares all four code blocks, including JavaScript and an unknown language, with the expected text. The introductory paragraph remains in place.

Tested in Chromium 159 with matching BlockNote core and code-block versions 0.57.1 and 0.58.0, using Shiki 4.6.1. This is a standalone editor. It doesn't exercise collaborative storage, third-party editor wrappers or Markdown import.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
