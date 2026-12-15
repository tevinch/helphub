# Forward a flag through Pydantic Settings

If a wrapper accepts a command-line option as data, attach its value with `=`. With the default [Pydantic Settings CLI parser](https://docs.pydantic.dev/latest/concepts/pydantic_settings/#integrating-with-existing-parsers), that keeps the leading dash inside the value.

```python
from pydantic_settings import BaseSettings, CliApp


class Dash(BaseSettings, cli_parse_args=True):
    flag: str = "--features"


settings = CliApp.run(Dash, ["--flag=-qfeatures"])
assert settings.flag == "-qfeatures"
```

With `["--flag", "-qfeatures"]`, the parser sees a second possible option before it has a value for `--flag`. Shell quotes around `"-qfeatures"` still produce two arguments. A field validator runs too late to change that split. Python documents the attached form in [argparse option value syntax](https://docs.python.org/3/library/argparse.html#option-value-syntax).

## Keep existing two-argument callers

When other programs already run `python forward.py --flag -qfeatures`, leave their arguments alone. In the Python wrapper, pass a normalized copy to [CliApp.run](https://docs.pydantic.dev/latest/concepts/pydantic_settings/#creating-cli-applications).

```python
import sys
from normalize import for_dash

settings = CliApp.run(Dash, cli_args=for_dash(sys.argv[1:]))
```

[for_dash](normalize.py) consumes the next token after an exact `--flag` even if it is `--help` or `--`. That is the tradeoff with unconditional values. A standalone `--help` still asks for help. A standalone `--` stops the rewrite and leaves the rest to the parser. A trailing `--flag` is left for the parser to reject.

This matches the small CLI above, where `--flag` is the only option that takes a value. For a larger command, account for the other options’ arity and subcommand boundaries first. Otherwise the same string could be a value for a different option.

## Check the receiving process

[forward.py](forward.py) runs a fixed child program that prints its argument list as JSON. From this directory, run the following in a virtual environment.

```sh
python -m pip install pydantic-settings==2.16.4
python forward.py --flag -qfeatures
python forward.py --flag=--help
python forward.py "--flag=--label=a b"
python test_forward.py
```

Each of the three invocations prints one list.

```json
["-qfeatures"]
["--help"]
["--label=a b"]
```

In your own wrapper, append `settings.flag` to the child's argument list as a single item. This example forwards one argument. If the child needs more arguments, give each its own list element. Check that the child supports the options you choose to forward.

The [test](test_forward.py) checks the child’s output for fourteen cases, including the default with no `FLAG` environment variable, an ordinary two-token value, and a literal `--`. Verified with Python 3.12.4, Pydantic 2.14.4 and pydantic-settings 2.16.4.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
