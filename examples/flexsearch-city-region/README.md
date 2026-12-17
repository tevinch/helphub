# Rank Vancouver, WA first in a city picker

When a person types `Vancouver WA`, the state code should outweigh the population difference. When they type just `Vancouver`, population is a useful tie-breaker. The same local FlexSearch index can handle both cases.

## Try it

Run these commands in this directory with Node.js and npm. The example was checked with Node.js 24.22.3 and FlexSearch 0.8.212.

```sh
npm install --ignore-scripts
npm test
```

The control searches separate fields with suggestions and groups the results by ID. It returns British Columbia first, even though Washington matches more fields. The example then checks the following choices using the same two cities plus North Vancouver.

| Input | First result |
| --- | --- |
| `Vancouver` | Vancouver, British Columbia |
| `Vancouver WA` or `Vancouver Washington` | Vancouver, Washington |
| `Vanc WA` or `Vancuver WA` | Vancouver, Washington |
| `Fort Vancouver WA` | Vancouver, Washington via an alternate name |
| `Vancouver 02` | Vancouver, British Columbia |

The final test adds 120 competing records whose alias starts with `Wa`. It checks that Washington still wins when the picker shows a single result.

## Use your own cities

Copy [cities.mjs](./cities.mjs). Build the index once from your local array, then call the returned function on each change.

```js
import { citySearch } from './cities.mjs';

const find = citySearch(cities);
const options = find('Vancouver, WA', 6);
console.log(options.map(city => [city.name, city.admin1Name, city.countryCode]));
```

Use a unique numeric `geonameId`, `name`, an optional array of `alternateNames`, `admin1Name`, `admin1Code`, `countryName`, `countryCode` and numeric `population`. Keep codes as strings to preserve leading zeros. Results are the city records, ready for your label formatter. Rebuild after editing the data.

## Why this changes the order

[FlexSearch document search](https://github.com/nextapps-de/flexsearch/blob/master/doc/document-search.md) supports custom fields. The `location` field combines names, aliases and regions while leaving the original record intact. All query terms can now match one field with `suggest: false`. The phonetic encoder can still treat different spellings alike, so the example checks the original text as a separate step.

The ranking function tests a whole city name and then a city followed by one literal region or country. It checks alternate names, prefixes and remaining phonetic matches next. Population and finally numeric ID break ties. The display limit applies **after** sorting.

This is a policy for city-first input. It does not parse every possible address. A region code can also be a country code, and tokens from different aliases can match together. Adjust the tiers if those cases matter. The example requests all matching records to avoid losing the right city to an early cutoff. Short prefixes can make that expensive. For a large corpus, measure on your target devices and consider waiting for more characters before searching. A smaller candidate cap trades away the guarantee that the best match was considered.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
