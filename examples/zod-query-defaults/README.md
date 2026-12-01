# Apply a URL query default only when decoding

A pagination link can leave `limit` out while the caller still gets a numeric limit after decoding. A Zod `.default(30)` makes the decoded `limit` required, and `.encode()` takes that same output type. Keep the field optional inside the codec and apply the default at the application boundary. [Zod codec defaults](https://zod.dev/codecs#defaults-and-prefaults)

```ts
import { pageQuery } from './query.ts';

pageQuery.decode(new URLSearchParams('cursor=abc'));
// { cursor: 'abc', limit: 30 }
pageQuery.encode({ cursor: 'abc' }).toString();
// cursor=abc
pageQuery.encode({ cursor: 'abc', limit: 30 }).toString();
// cursor=abc&limit=30
```

[The codec](query.ts) validates a single cursor and an optional base-10 integer limit from 1 to 100. It ignores unrelated query parameters on decode and encodes only the two pagination fields. The `pageQuery` methods give separate application types for reading and writing. Use `queryCodec` for Zod schema composition, where decoding can return an absent limit.

Run the checks with Node.js 24 or newer.

```sh
npm ci
npm run check
```

The checks exercise the URL round trip, both encoding paths, invalid input, and the TypeScript contract. Zod is pinned to 4.6.7.

## Optional coffee

If this saved you time, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
