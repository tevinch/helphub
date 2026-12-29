# Keep an 18 × 18 D2 grid within the glob budget

In D2 v0.12.1, move the wildcard that hides empty cells below the explicit color groups. The group members keep their own opacity and fill. The remaining cells become transparent and all labels disappear.

```d2
# After the layout and grid map
[A01; B02]: {style.opacity: 1; style.fill: "#00695c"}
# Other color groups go here

*: {style.opacity: 0; label: ""; style.border-radius: 0}
```

The number in the error measures compiler work. It includes matching the rule as fields are added. Putting the rule first leaves it active throughout the individual assignments in each array. Putting it last avoids those extra passes. [D2's compiler](https://github.com/d2lang/d2/blob/v0.12.1/d2ir/compile.go#L2326-L2351) revisits active globs, and [direct values take precedence over glob defaults](https://github.com/d2lang/d2/blob/v0.12.1/d2ir/compile.go#L3178-L3205).

This works for a single default rule and explicit cell properties. If several globs set the same property, preserve their relative order. A much larger grid can still hit the limit.

## Render and check the result

Use the [D2 v0.12.1 CLI](https://github.com/d2lang/d2/releases/tag/v0.12.1) and Python 3 in this directory.

```sh
d2 grid.d2 grid.svg
python3 verify.py
```

Open `grid.svg` to see a checkerboard with teal, violet and amber bands. [The test](verify.py) checks every position in the [sample grid](grid.d2), including 162 transparent cells, the colors of the other 162 cells and the absence of text labels. Then it moves just the wildcard above the groups in a temporary copy and checks for the expansion error.

The test uses v0.12.1's SVG structure and compiler budget. If a newer release accepts both versions, the failure check will need updating.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
