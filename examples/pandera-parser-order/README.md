# Run a frame parser between two sets of column parsers

Suppose a ticket with priority `" HIGH "` must go to the fast queue. If the routing rule sees the original string, it can silently choose the regular queue. In one Pandera model, [frame parsers run before ordinary column parsers](https://pandera.readthedocs.io/en/stable/parsers.html). Moving the methods around in the class won't change that order.

Split the model at the point where the routing rule needs clean inputs.

```python
clean = Inputs.validate(raw)
result = Routed.validate(clean)
```

[example.py](example.py) contains both models. The input model normalizes `priority` and `channel`, fills missing priorities with `normal` and checks the permitted values. It leaves unrelated columns available for the next stage.

The second model uses the normalized columns to choose a queue. Its frame parser inserts `queue` at position zero when absent. When present, it keeps the column in place, respects explicit overrides and fills only null entries. A final column parser strips and uppercases queue names. A blank override fails the length check.

The `urgent` flag is a separate example of a value derived from one clean column. It fits a `ParsedField` with `source="priority"`. The script reserves the output name to avoid replacing an incoming column. Rename that field and guard together if the name is already in use.

## Try it

Save [example.py](example.py) and [test_example.py](test_example.py) side by side. Run these commands from their directory in a fresh Python 3.12 environment.

```sh
python -m pip install "pandera[pandas]==0.37.0" "pandas==3.1.2"
python example.py
python -m unittest -v
```

The two input rows contain a padded priority and a missing one. The output keeps the original index.

```text
    queue priority channel  urgent
42   FAST     high    chat    True
9   EMAIL   normal   email   False
```

The tests also cover an existing queue, a separate note column, repeated calls on the original input, invalid inputs, invalid final values and an output name collision.

## Where to put the checks

Each validation runs its own checks. Put only the constraints needed by the routing rule in `Inputs`. A failed first pass stops the pipeline before the second model has an opportunity to repair anything. Keep validation enabled and retain the default non-strict input schema here so later fields pass through. If your final contract is strict, declare every permitted output column there.

The trade-off is two validations and possible extra copies. When the only dependency is one derived column feeding another, try [declared parser dependencies](https://pandera.readthedocs.io/en/stable/parsers.html#deriving-columns) first. This example uses the pandas backend.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
