# List private recipes and aliases in Just

Use Just’s JSON dump to see recipes and aliases hidden from `just --list`. The Python 3 helper prints their names and descriptions, marks private entries, and uses Just’s own `--show` output for exact alias targets. It only runs inspection commands. Use it with a justfile you already trust.

If your installed version lists `--include-private` in `just --help`, you can run `just --list --include-private` directly. On Bazzite, use `ujust --list --include-private`. The option was merged after 1.59.0. The helper below also works on 1.59.0 and prints qualified alias targets. [Upstream change and examples](https://github.com/casey/just/pull/3796)

## Try it on Bazzite

Download [list-recipes.py](list-recipes.py), then run these commands from the folder where you saved it.

```sh
python3 list-recipes.py ujust
ujust --show _install-system-flatpaks
```

The installed `ujust` wrapper forwards flags to Just and points it at `/usr/share/ublue-os/justfile`, where the distribution’s recipes are imported. The second command shows the recipe body if that name is present on your image. Substitute any name from the listing to inspect it. [Universal Blue wrapper](https://github.com/ublue-os/config/blob/main/build/ublue-os-just/ujust) · [Bazzite commands](https://docs.bazzite.gg/Installing_and_Managing_Software/ujust/)

## Try it on a regular justfile

With Just 1.59.0 and Python 3 installed, try the included fixture from this example directory.

```sh
just --justfile fixture/justfile --list --list-submodules
python3 list-recipes.py just --justfile fixture/justfile
just --justfile fixture/justfile --show scan-checks
```

The second command includes these entries among its results.

```text
    _prepare [private]  # Prepare inputs for the example.
    checks::prep [private]  # alias for checks::_prepare. Prepare the checks.
    generate-input [private]  # Generate input for another recipe.
    scan-checks  # alias for checks::scan. Check a sample result.
```

Imports appear alongside the root recipes. Submodule entries use `module::name`, so they can be passed to `just --show` directly. An alias shows the target recipe’s description when one is available. The helper looks up each alias with `--show` because the tested JSON format gives the target’s bare name even when it belongs to another module.

Verified on Just 1.59.0 with an imported file, a submodule, and two recipes with the same name in different modules. Both listing from an unrelated directory with an absolute justfile path and looking up the printed alias names worked. The fixture would create a `recipe-ran` marker if any recipe body ran. Inspection left no marker. [Just recipe listings](https://github.com/casey/just/tree/1.59.0#listing-available-recipes)

The `[private]` marker describes the entry's own name or attribute. The full listing also includes unmarked entries such as a public alias whose target is private or a recipe inside a private module. Those entries can be hidden in the standard list.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
