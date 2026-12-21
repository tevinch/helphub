# Require a filter in both Pydantic and JSON Schema

A missing placement can mean “no preference”. An empty placement object can mean someone forgot to supply a filter. To catch that before submission, put the valid shapes in the Python type that generates the schema.

[filters.py](filters.py) has two cases. `WithRegions` requires a nonempty regions list and also accepts providers. `ProvidersOnly` requires a nonempty providers list and allows regions to be omitted or null. This puts a request with both lists in just one branch. Both models reject unknown placement keys.

```python
from filters import Proposal

request = Proposal.model_validate_json('{"placement":{"providers":["a"]}}')
print(request.model_dump_json(exclude_unset=True))
# {"placement":{"providers":["a"]}}
```

Use `exclude_unset=True` to preserve omissions when forwarding a payload. An explicit null will still be included.

| Request | Expected |
| --- | --- |
| `{}` or `{"placement":null}` | Accept without a preference |
| `{"placement":{"regions":["east"],"providers":["a"]}}` | Accept both lists |
| `{"placement":{"regions":null,"providers":["a"]}}` | Accept providers alone |
| `{"placement":{}}` or `{"placement":{"regions":null}}` | Reject missing filters |
| `{"placement":{"regions":[],"providers":["a"]}}` | Reject the empty list even with valid providers |

## Export once and check a client

Run in a fresh Python 3.12 environment in this directory.

```sh
python -m pip install pydantic==2.14.4 jsonschema==4.26.0
python filters.py > proposal.json
python check.py proposal.json
```

[check.py](check.py) reads the saved schema, validates it against Draft 2020-12 and compares its results with the Pydantic model and the expected outcomes. It also checks that valid requests round-trip and reach the expected Python class.

To try the exported contract with JavaScript, install `ajv@8.20.0` in a scratch project and run this CommonJS snippet alongside `proposal.json`.

```js
const Ajv = require("ajv/dist/2020")
const validate = new Ajv().compile(require("./proposal.json"))
console.log(validate({ placement: {} }))                         // false
console.log(validate({ placement: { providers: ["a"] } }))       // true
console.log(validate({ placement: { providers: [], regions: ["east"] } })) // false
```

All 55 cases agreed across Pydantic, python-jsonschema and Ajv 8.20.0 on Node.js 24.22.3. Four inputs slipped through the schema in a control with just an after-validator, including the empty placement object.

## Tradeoffs

Pydantic [exports unions as `anyOf`](https://pydantic.dev/docs/validation/latest/concepts/json_schema/). The JSON stays flat, but callers now receive one of two Python classes. Client generators vary in their handling of nullable unions and references. Test the generated client with the table above before relying on it. The checks here cover schema validators.

`Names` checks list length and string item types. It allows empty strings. Add your real constraints to the corresponding list or item types. Separate types for regions and providers can encode different rules. This example checks the shape of a request only.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
