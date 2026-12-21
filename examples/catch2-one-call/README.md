# Check a return value and catch unexpected exceptions in one call

```cpp
REQUIRE(foo() == 42);
```

With exceptions enabled, Catch2 evaluates `foo()` once. If it throws, Catch2 reports an unexpected exception and the test case stops. If it returns, Catch2 checks the comparison. A separate `REQUIRE_NOTHROW(foo())` beforehand would make a second call on the success path.

Use `REQUIRE_NOTHROW(stream.flush())` when completing the call without an exception is all you want to assert. The macro discards the result. Even `REQUIRE_NOTHROW(foo() == 42)` passes when `foo()` returns 41 because evaluating the comparison produced `false` without throwing.

## Try all three outcomes

Put [one_call.cpp](one_call.cpp) alongside the official [header](https://raw.githubusercontent.com/catchorg/Catch2/v3.16.1/extras/catch_amalgamated.hpp) and [source](https://raw.githubusercontent.com/catchorg/Catch2/v3.16.1/extras/catch_amalgamated.cpp) from Catch2 v3.16.1. Build in a scratch directory with a C++17 compiler.

```sh
c++ -std=c++17 one_call.cpp catch_amalgamated.cpp -o one_call
./one_call -s
```

The default run passes three assertions. The reader returns 42 for the equality check and 41 for the no-throw check. The third case uses a `void` operation.

Run these commands separately. Each selects one deliberately failing test hidden from the default run.

| Command | Catch2 output | Calls |
| --- | --- | --- |
| `./one_call '[wrong]'` | `41 == 42` | One `read called` line |
| `./one_call '[throws]'` | Unexpected exception with message `reader offline` | One `read called` line |

Both commands returned a nonzero status with Catch2 3.16.1 and Apple Clang 15 on macOS. The trace comes from the reader itself, so you can also see whether a change calls it twice.

See Catch2's [natural expressions](https://github.com/catchorg/Catch2/blob/v3.16.1/docs/assertions.md#natural-expressions) and [exception assertions](https://github.com/catchorg/Catch2/blob/v3.16.1/docs/assertions.md#exceptions).

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
