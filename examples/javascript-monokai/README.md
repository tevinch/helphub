# JavaScript identifiers in Monokai

Pygments 2.21.0 assigns ordinary JavaScript names such as `size` and `moveTo` to `Name.Other`. Its Monokai style colors that token green. To give identifiers Monokai’s off-white foreground and keep the other token colors, run the included renderer on a JavaScript file.

```sh
python -m pip install Pygments==2.21.0
python render.py < example.js > example.html
```

Open `example.html` in a browser. The file includes its stylesheet. For example, in `const size = Math.max(20, width);`, `size`, `max` and `width` appear off-white, `Math` stays green and the number stays purple.

The style overrides a single entry in `MonokaiStyle.styles`. The JavaScript lexer still emits `Name.Other` for those names. If you already generate HTML with Pygments’ standard CSS classes, load a scoped rule after the Monokai stylesheet instead. Put `class="javascript-example"` on a parent of your highlighted block.

```css
.javascript-example .highlight .nx { color: #f8f8f2; }
```

For a known list of names that should retain an accent, apply the built-in filter to the lexer before passing it to `highlight`.

```python
lexer = JavascriptLexer()
lexer.add_filter("highlight", names=["moveTo"], tokentype=Name.Function)
```

This matches the spelling wherever it occurs as a name, including a variable named `moveTo`. It cannot infer whether a name is a method call. Pygments’ stock JavaScript lexer has no setting for editor-style semantic classification.

[Custom styles](https://pygments.org/docs/styles/) · [Built-in filters](https://pygments.org/docs/filters/#NameHighlightFilter)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
