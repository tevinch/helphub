# Inspect a SilverBullet page event

Pass the label and the table to `print` as separate arguments. In SilverBullet 3.0.1, [print converts each argument to text](https://github.com/silverbulletmd/silverbullet/blob/3.0.1/client/space_lua/stdlib.ts#L43-L58). The expression `"Data: " .. e.data` fails before the function runs. Using `table.concat` assumes every entry in the sequence can be joined, which fails when the previous page is missing.

## See the actual values

1. Put [Page Events.md](Page%20Events.md) in `Library/` in a test space. You can also paste the fenced block into a new page under `Library/`. Replace the previous test listener if you already have one.
2. Open the browser console before loading the space. Start on `index` in a fresh tab. Run **System: Reload** after changing the block.
3. Follow links from `index` to `Studio/Plan`, then `Studio/Map`, then back to `Studio/Plan`. Any two existing pages will work. Use their actual names in the comparison.

Here is the relevant part of the log for a fresh visit and the next three clicks.

```text
Data: {index, nil}
Current: index Previous: nil
Data: {Studio/Plan, index}
Current: Studio/Plan Previous: index
Data: {Studio/Map, Studio/Plan}
Current: Studio/Map Previous: Studio/Plan
Data: {Studio/Plan, Studio/Map}
Current: Studio/Plan Previous: Studio/Map
```

For [this event](https://github.com/silverbulletmd/silverbullet/blob/3.0.1/docs/Reference/Space%20Lua/Event.md), the first and second slots held the current and previous page names. Inspect the whole value first when working with a different event or release. The example on the reference page uses `e.data.name`. In this test the keys were numeric.

I checked the four events in Firefox 162 and Edge 158 against SilverBullet 3.0.1 in disposable spaces. The three linked pages and the listener file kept their original contents. Remove the listener and reload when you’re finished. Page names can appear in the log, so check them before sharing output.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
