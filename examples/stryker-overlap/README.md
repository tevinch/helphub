# Test edits inside a multiline expression with StrykerJS

If a change touches the second operand of an `&&` on its own line, a single-line `mutate` range can miss the operator. Give Stryker the whole file and let an [ignore plugin](https://stryker-mutator.io/docs/stryker-js/disable-mutants/) check the span of each syntax node against that file’s changed lines.

## Try it

In a copy of this directory, use Node 24 and npm.

```sh
npm install --ignore-scripts
npm test
```

One run tests two files named `rules.ts`. The [last step](verify.mjs) checks the actual mutation report and prints `Verified both files in the same mutation report.`

| File and selected lines | Tested | Ignored |
| --- | --- | --- |
| [site](src/site/rules.ts) · 3 | The logical operator and both condition replacements on lines 2–3 | The return value on line 4 |
| [cart](src/cart/rules.ts) · 7, 12, 15 | The enclosing array, object and method call, plus the selected items | The first array, including its line 3, and the strings on lines 6, 8 and 11 |

With StrykerJS 10.1.1 and Node 24.22.3 the tests killed 15 mutants. The report also listed 11 ignored mutants. A separate run using just the four single-line ranges tested seven mutants and missed the multiline condition entirely.

## Use your own changes

1. Start from your existing diff. Write [changes.json](changes.json) using project-relative paths and one-based line numbers in the **new** files. Skip deleted files and deletion-only hunks. Skip the run if no lines remain.
2. Keep your runner, test command, ignore rules and coverage settings. Add [overlap.mjs](overlap.mjs) to `plugins` and `overlap` to `ignorers`. Use the eligible changed file paths as `mutate` entries, without line suffixes. See [stryker.config.mjs](stryker.config.mjs) for an example. Run Stryker from the project root. The assertions in `verify.mjs` are specific to the sample.
3. Check the report after upgrading Stryker. The [10.1.1 Babel transformer](https://github.com/stryker-mutator/stryker-js/blob/v10.1.1/packages/instrumenter/src/transformers/babel-transformer.ts#L44-L48) supplies the filename through `path.hub.file.opts.filename`. That detail could change. The plugin throws if it can’t match a filename.

The sample accepts simple JS and TS paths with forward slashes. It assumes your diff already excludes tests and files outside your usual mutation scope. It also counts enclosing nodes such as function bodies that span a changed line, including a whitespace-only edit inside the body. Stryker still processes entire files and reports ignored mutants. The savings come from skipping test runs for unrelated nodes.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
