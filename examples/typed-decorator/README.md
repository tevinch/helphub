# Type a class-based decorator with and without parentheses

A callable instance can handle both spellings while leaving the decorated function's arguments alone. Save [trace_calls.py](trace_calls.py) beside the module where you want the decorator. It uses Python 3.12 syntax and the standard library.

```python
from trace_calls import trace

@trace
def plain(key: int) -> int:
    return key

class Cache:
    @trace(label="lookup")
    @classmethod
    def lookup(cls, key: int) -> int:
        return key

    @trace()
    @staticmethod
    def normalize(key: int) -> int:
        return abs(key)

assert plain(key=1) == 1
assert Cache.lookup(key=2) == 2
assert Cache().normalize(key=-3) == 3
```

## Where the signatures go

`trace = Trace()` creates the decorator once. The overload that takes only keyword options returns a configured `Trace`. The overloads taking a target preserve its parameter list and return type. Those type parameters belong to each use of `__call__`, so the same instance can decorate functions with unrelated signatures.

| Spelling | What runs during decoration |
| --- | --- |
| `@trace` | `trace(fn)` |
| `@trace()` | `trace()(fn)` |
| `@trace(label="lookup")` | `trace(label="lookup")(fn)` |

When someone calls the resulting function, only the wrapper runs. A callable first argument is forwarded to the original function just like any other argument.

A normal wrapper function already binds the instance for ordinary methods. In the order shown above, `trace` receives a descriptor for class and static methods. It wraps the underlying `__func__` and reapplies the descriptor. The static method case comes first because a `staticmethod` object is itself callable in Python 3.12. Returning a plain function there would cause instance access to insert an unwanted argument. See Python's [descriptor guide](https://docs.python.org/3.12/howto/descriptor.html#kinds-of-methods).

This changes the public decorator to an instance. The decorated value has normal function or method behavior. Use this pattern when callers do not need a custom wrapper object's attributes. The event list only demonstrates call order. Replace the append with your own behavior.

## Verify the calls

Put [check.py](check.py) and [rejected.py](rejected.py) alongside the decorator. With Python 3.12 and Pyright on your path, run the following in that directory.

```sh
python3.12 check.py
pyright --pythonversion 3.12 trace_calls.py check.py
```

Python 3.12.4 reported 30 wrapped calls. The checks cover two rounds of calls, keyword arguments, a derived class, an unbound method, a callback argument and a zero-argument function. Pyright 1.1.374 and 1.1.414 both revealed `(key: int) -> int` for all eight plain and bound examples with no errors or warnings in strict mode.

The next command **should fail**. Each version rejected all ten marked calls, one diagnostic per line.

```sh
pyright --pythonversion 3.12 rejected.py
```

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
