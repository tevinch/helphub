# Check links inside Markdown notes and tabs with lychee

Python-Markdown recognizes a four-space paragraph inside an admonition or content tab as ordinary content. Let it render each source file to an HTML fragment, then let lychee check the result. This checks the author's links without building the site or adding its theme navigation. Fenced and inline code remain examples.

Copy `render_fragment.py` to your project. On macOS or Linux, with lychee installed, run the following from the project root. Use your documentation environment if it already has Python-Markdown and PyMdown Extensions.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install Markdown==3.11.4 pymdown-extensions==13.1.2
chmod +x render_fragment.py
lychee --dump --include-verbatim=false --preprocess ./render_fragment.py 'docs/**/*.md'
lychee --include-verbatim=false --preprocess ./render_fragment.py 'docs/**/*.md'
```

The first command with lychee lists the links for inspection. The second checks them. You can pass one filename instead of the glob. Lychee receives the original path, so a relative link in `docs/setup/install.md` resolves from `docs/setup/`. Pass `--config path/to/lychee.toml` if you keep your configuration elsewhere. `--include-verbatim=false` overrides an existing `include_verbatim = true` for this run.

The renderer enables admonitions, tabs, SuperFences and heading IDs. Match the extensions and heading-ID settings to your site if they differ. Site plugins that rewrite URLs or inject content run only in a full site build. Diagnostics refer to lines in the rendered fragment, which can differ from the source lines.

## Reproduce the check

With the same environment active, run `python verify.py`. With lychee 0.24.2, the source-only check found all three relative links inside a nested note and tabs, including a reference-style link. It skipped the URLs in two fenced commands and an inline code span. A missing content link caused the real offline check to fail. Restoring its target made it pass.

[Lychee preprocessor documentation](https://github.com/lycheeverse/lychee/tree/lychee-v0.24.2#supported-file-formats) · [PyMdown tabbed extension](https://facelessuser.github.io/pymdown-extensions/extensions/tabbed/)

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
