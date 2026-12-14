# Include a component’s directory and its CI fixes in git-cliff

An overlay release might need a packaging change under `overlay/` and a fix in `ci/` whose subject starts with `fix(overlay):`. Adding the whole CI directory to the path filter would also bring in changes for other components.

[select_commits.py](select_commits.py) lets git-cliff resolve the paths, parse the commits and render the changelog. Python selects which entries reach the template.

## Run it

Use Python 3.9+ and git-cliff on your PATH. From the root of your repository, point `example` to the directory containing these files.

```sh
example=/path/to/git-cliff-path-or-message

python3 "$example/select_commits.py" 'overlay/**' '^(feat|fix)\(overlay\)!?:' \
  --config "$example/cliff.toml"
```

The command prints Markdown to standard output. The [example config](cliff.toml) shows each selected subject description and short commit ID under its release. To use a project template, change the config path or omit `--config` for normal discovery.

| Changed file | Subject | Included |
| --- | --- | --- |
| `overlay/a` | `fix(app): narrow layout` | Yes, by path |
| `ci/config` | `fix(overlay): correct package` | Yes, by subject |
| `overlay/b` | `feat(overlay): add widget` | Yes, once |
| `ci/config` | `fix(app): other package` | No |

The second argument is a Python regular expression applied to the first line of `raw_message`. A matching line in the body has no effect. The optional `!` also matches breaking changes.

```sh
# All core changes plus protocol features anywhere, since a chosen tag
python3 "$example/select_commits.py" 'core/**' '^feat\(protocol\):' --range v1.1.0..HEAD

# Only protocol features that also touched src/protocol/
python3 "$example/select_commits.py" 'src/protocol/**' '^feat\(protocol\):' --both
```

## Why use two contexts?

1. Run `git-cliff --context` for the normal release boundaries and order.
2. Run `git-cliff --context --include-path 'overlay/**'` over the same history. Use the commit IDs as a membership set. A tag on an unrelated file can disappear from this view.
3. Filter the first context, dropping empty releases. Pass it to `git-cliff --from-context -`. A commit matching both conditions keeps its original position and appears once.

Start with a config that can see the full history of interest. Existing path restrictions, parser skips and other filters still apply. The script disables external commands with `--no-exec`. It assumes a single repository, one entry per commit and a template rendering `commits`. Release-wide statistics, contributors, submodule lists and version bumps are not recalculated. For counts in a template, use `{{ commits | length }}`. No matches produce no output.

## Checks

Run `python3 "$example/test_select_commits.py"` to check the selection logic. With git-cliff 2.14.2 and Python 3.12, a 14-commit fixture with three tags also exercised the actual rendered Markdown. In that history the path-only run put all three overlay commits under Unreleased. The combined report kept three entries under v1.1.0, two under v1.2.0 and one under Unreleased. The intersection contained just the one overlapping commit.

[git-cliff monorepo paths](https://git-cliff.org/docs/usage/monorepos/) · [Loading a modified context](https://git-cliff.org/docs/usage/load-context/)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
