# Export one Valibot union as `oneOf`

Your schema can decide which unions are exclusive without changing validation. Put a shared, empty metadata action on each disjoint union and pass the matching hook to [the converter](https://github.com/open-circle/valibot/tree/main/packages/to-json-schema#override-functions).

```js
const exclusive = v.metadata({});
const choice = v.pipe(v.union(branches), exclusive);

const output = toJsonSchema(choice, {
  overrideAction({ valibotAction, jsonSchema }) {
    if (valibotAction !== exclusive) return;
    const { anyOf, ...rest } = jsonSchema;
    if (!Array.isArray(anyOf) || 'oneOf' in rest) {
      throw new Error('Expected an inline union');
    }
    return { ...rest, oneOf: anyOf };
  },
});
```

Use the **same action object** on the schema and in the hook. The converter has already processed the branches when it calls the hook. An empty marker adds no custom keyword. Adding `oneOf` through a plain metadata value alone would leave the original `anyOf` in place.

[check.mjs](check.mjs) uses three alternatives. The first requires a string `foo`. The second forbids `foo` and requires a string `bar`. The third forbids both. That makes them disjoint on JSON inputs. The boolean is unrestricted in the first two cases. If `false` should forbid both keys in all cases, use `v.literal(true)` in the first two branches.

Only mark unions whose **exported** alternatives are disjoint. `oneOf` requires exactly one match and can require more validation work. The example leaves an overlapping string union alone. It expects inline alternatives, so check the export structure before using it with references.

## Run the check

With Node 24 in this directory, run

```sh
npm install --ignore-scripts
npm test
```

The script prints the draft-07 schema and compares Valibot with Ajv on 125 inputs. It checks the same union at two locations, the title, an unrelated overlapping union and a second export. All 17 accepted inputs match exactly one branch. The cases include missing properties, both strings together, nulls and wrong types.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
