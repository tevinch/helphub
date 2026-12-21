# Where did `go()` settle?

For a flat, synchronous chart where `go()` always enters `A`, read the active state in the caller after `go()` returns.

```python
from eventless import Flow

chart = Flow()
chart.go()
(end,) = chart.configuration
print("A", "->", end.id)  # A -> C
```

The chart starts in `idle`. The named event goes from `idle` to `A`, so `after_go` sees `A` as its target. The two eventless transitions then take the chart through `B` to `C`. The [processing model](https://python-statemachine.readthedocs.io/en/latest/processing_model.html#macrosteps-and-microsteps) explains how those steps fit together.

## When the first entry can vary

[GoTrace](eventless.py) uses a [listener](https://python-statemachine.readthedocs.io/en/latest/listeners.html) to record entries during one call. It pairs the first entry with the state active when the call returns. It uses state IDs, so a custom numeric state value won't change the report.

```python
from eventless import Flow, GoTrace

chart = Flow()
trace = GoTrace(chart)      # Attach once.
print(trace.run())         # ('A', 'C') — this calls chart.go()
print(trace.entries)       # ['A', 'B', 'C']
chart.reset()
print(trace.run())         # ('A', 'C')
```

If a guard stops the chain at `B`, the pair is `('A', 'B')`. An ignored call with no entry returns `None`. Exceptions that escape `go()` propagate. The helper returns the pair in place of the event's own return value.

Use this with a single active state and one top-level, synchronous caller. If a callback queues another external event, that event may also run before the caller regains control. A call made inside an ongoing transition may only enqueue work. Neither case gives a reliable boundary for an individual event.

## Run the example and tests

With Python 3.12 in an empty virtual environment, run these commands from this directory.

```sh
python -m pip install python-statemachine==3.2.2
python eventless.py
python -m unittest -v
```

On 3.2.2 the example printed the three entries and one `A -> C` result on each pass. A separate `after_transition` listener saw `idle -> A`, `A -> B` and `B -> C` individually. The tests also exercise a changing guard and an existing entry callback with both `StateChart` and `StateMachine`.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
