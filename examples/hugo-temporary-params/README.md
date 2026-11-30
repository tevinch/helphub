# Temporary site parameters for Hugo

Use one command to set a debug flag or a release version for a single Hugo run. The helper passes the values to Hugo using its documented `HUGO_PARAMS_` variables in the child process. [Hugo configuration guide](https://gohugo.io/configuration/introduction/#environment-variables)

With Python 3 and `hugo` on your PATH, run this from the example directory.

```sh
python3 hugo_params.py --param showTemplateInfo=true --param "version=000 release candidate=2" -- server --source site --environment production
```

Open the local URL Hugo prints. The sample page shows `on`, `000 release candidate=2`, and `true` for `hugo.IsProduction`. Use `python` if that is your Python 3 launcher.

For your own site, copy `hugo_params.py` to the project directory and omit `--source site`. Repeat `--param` as needed, then put Hugo's command and flags after `--`. The last value wins if you name the same parameter twice.

The helper covers top-level `[params]` keys made of ASCII letters or digits. Set defaults such as `showTemplateInfo = false` and `version = 'default version'` in your existing configuration so Hugo knows which value is a Boolean and which is a string. Hugo trims outer whitespace from overrides of existing string parameters.

Run `python3 check.py` to repeat the scripted checks. They exercised the official Hugo 0.171.0 binary on macOS arm64, including a production server and build, repeated runs, exit status, and a byte comparison of `hugo.toml` before and after. Windows execution remains unverified.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
