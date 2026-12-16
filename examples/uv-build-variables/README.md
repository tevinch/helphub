# Check which uv can read S2FFT's build settings

If `uv venv` reports an unknown field named `extra-build-variables`, check the uv executable in the shell that printed the warning.

```sh
uv --version
type -a uv
```

In PowerShell, use `Get-Command uv -All` for the second command. A shell alias, an activated environment or an editor can select a different copy.

[uv 0.8.6](https://github.com/astral-sh/uv/releases/tag/0.8.6) introduced these build variables. If your copy is older, use [the update method for your installation](https://docs.astral.sh/uv/getting-started/installation/#upgrading-uv), then confirm the version in the same shell. You can also use the full path to an up-to-date uv. This is a minimum for the setting alone.

Keep both tables in [S2FFT's project file](https://github.com/astro-informatics/s2fft/blob/5ec571034ca00efeb9fa573f005569a5d4d14426/pyproject.toml#L135-L143). The sources table points at local plugins. The later table sets a CMake policy minimum for building `so3` from source. Skipping configuration would also skip those settings.

## Check without disturbing your environment

Save [check.py](check.py) and run it from the S2FFT checkout with Python 3.11 or later. Optionally supply the exact path of the uv executable you want to check.

```sh
python3 /path/to/check.py
python3 /path/to/check.py /path/to/uv
```

The script copies only `pyproject.toml` to a temporary directory, runs `uv venv` offline there and starts that environment's Python. It also checks the resolved pip build settings with `--show-settings`. It installs no dependencies. The temporary environment is removed on exit.

For a compatible uv with that project file, look for both lines after the version.

```text
Temporary environment works.
so3 build setting found: CMAKE_POLICY_VERSION_MINIMUM=3.5
```

Then use that same uv in your checkout to create the environment at a **new, unused path**, e.g. `uv venv .venv-s2fft`. Leave any working environment in place. If the original command still warns despite a passing check, compare the executable, working directory and project revision. A separate `uv.toml` can affect [configuration discovery](https://docs.astral.sh/uv/configuration/files/).

## What the check establishes

On macOS with Python 3.12.4 and the file above, uv 0.8.5 created an environment but warned about the unknown key. It highlighted line 142 here. Both 0.8.6 and 0.13.16 ran the interpreter and reported the expected setting twice. This checks configuration discovery only. The settings display is diagnostic output and its format may change. The check does not install S2FFT, compile `so3` or test CUDA.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
