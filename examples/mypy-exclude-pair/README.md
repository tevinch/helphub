# Reject one invalid pair of keyword arguments

Suppose a caller can omit the *value* of either argument by passing `None`, but supplying a value for `bar` requires a value for `baz`. Both keywords are still required.

| `bar` | `baz` | Allowed |
| --- | --- | --- |
| `None` | `None` | Yes |
| `None` | `int` | Yes |
| `int` | `int` | Yes |
| `int` | `None` | No |

There are only two conditions to write. Either `bar` is `None`, or `baz` is an integer. The two overloads in [api_example.py](api_example.py) express those conditions. Their overlap has the same return type. The implementation can still use both unions and a runtime check.

```python
from api_example import foo

foo(bar=None, baz=None)
foo(bar=0, baz=42)
foo(bar=0, baz=None)  # mypy reports [call-overload]
```

Keep the broad signature on the implementation alone. Adding it as another overload would allow the forbidden call again. A return type of `Never` would also allow the call and could make later code look unreachable.

## Handling values from elsewhere

If both arguments have type `int | None`, one path could still pass an invalid pair. Narrow the arguments where you call the function.

```python
def checked(bar: int | None, baz: int | None) -> int | None:
    if bar is None:
        return foo(bar=bar, baz=baz)
    if baz is not None:
        return foo(bar=bar, baz=baz)
    raise ValueError("bar requires baz")
```

For the reversed rule, swap the two parameter names throughout the variants and guard. For a different rule, “at least one value is required,” see `choose` in the same file. Give each possible non-None argument one variant where that argument is required and the others are optional. This takes one variant per argument.

Static checks cover typed callers with strict optional checking. Keep validation for untyped input and `Any`. The runtime guard can give a custom reason. Mypy supplies its standard call-site diagnostic.

## Verify

With Python 3.12 and mypy 2.4.1, run these commands from this folder in a virtual environment.

```sh
python -m pip install mypy==2.4.1
python check.py
```

The check runs mypy in strict mode on separate valid and invalid callers. It expects no errors for the valid file, four `call-overload` diagnostics for concrete invalid calls, and one `arg-type` diagnostic for two unconstrained unions. It also runs the valid examples, including zero as a real value.

[Overload variants and implementations](https://mypy.readthedocs.io/en/stable/more_types.html#function-overloading) · [Never and unreachable code](https://typing.python.org/en/latest/guides/unreachable.html)

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
