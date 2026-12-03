# Group shortcuts for Just

Use `just ls nas` as a shortcut for `just ls synology`. Both show the same
group, including the recipe descriptions and ordinary aliases already managed
by Just. The default `just` command lists all groups and shows the available
shortcuts next to their headings.

## Try it

From this directory, run these commands with Just 1.59.0 and Python 3.9 or
later on a system with a POSIX shell, such as macOS, Linux, or WSL.

```sh
just
just ls synology
just ls nas
just ls gh
just ls omp
```

Both Synology commands show these entries.

```text
Available recipes:
    [synology]  [alias: nas]
    send-wol-signal # Print the NAS wake command as an example. [alias: wake-nas]
    show-config
```

`just wake-nas` runs the ordinary recipe alias. The demo prints the example
command so you can try it without sending a packet.

## Add shortcuts to your project

Copy `list-groups.py` beside your justfile. Set `GROUP_ALIASES` to the
shortcuts and canonical group names you want. Use one shortcut per group and choose
shortcuts distinct from the canonical group names. Put the `ls` recipe first if
you want `just` to open this listing by default. Copy these lines into your
justfile, or use the body to replace your existing listing recipe.

```just
[positional-arguments]
@ls group="":
    python3 {{quote(justfile_directory() / "list-groups.py")}} {{quote(just_executable())}} {{quote(justfile())}} "$1"
```

The helper passes the canonical name to Just's native `--list --group`
filter and adds the shortcut label to the matching section heading. Choices
already made in your justfile, including recipes in multiple groups and
private recipes, still apply. The helper prints plain text and shows Just's
error if the resolved group is missing.

Run `python3 verify.py` to check the default listing, both forms of all
three group names, and the ordinary recipe alias in a disposable copy.

## Optional coffee

If this example saved you some time and you’d like to buy me a coffee, a
contribution is entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
