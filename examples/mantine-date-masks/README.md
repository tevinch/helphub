# Partial dates with Mantine MaskInput

Keep a numeric draft while the user types. Submit an ISO date only after the draft passes a calendar check. This uses [MaskInput](https://mantine.dev/core/mask-input/) from Mantine Core 9.9.2. You can keep [MaskedDateInput](https://mantine.dev/dates/masked-date-input/) for fields that need separate day, month and year controls or a calendar.

Copy `NumericDate.jsx` and `dates.mjs` into an app with MantineProvider and the core stylesheet.

```jsx
<NumericDate name="period" label="Reporting month" valueFormat="MM/YYYY"
  defaultDigits="122026" onChange={(iso) => console.log(iso)} />
```

| Format | Input | Submitted |
| --- | --- | --- |
| MM/YYYY | 12/2026 | 2026-12-01 |
| MM/YY | 02/25 | 2025-02-01 |
| DD/MM/YY | 29/02/24 | 2024-02-29 |
| YYYY | 2026 | 2026-01-01 |
| DD/MM/YYYY | 05/04/2026 | 2026-04-05 |

The five formats above are the whole list. Four-digit years must be 1000–9999. Two-digit years always mean 2000–2099, so choose a different century rule for historical records. Only enter or paste digits in the indicated order. The mask can discard excess characters.

The visible input has no name. Its paired hidden field carries the ISO value. During an edit, `onChange` gets `null` for a cleared, partial or invalid date. Partial or invalid drafts block normal form submission. An optional blank submits an empty string. Use `required` to disallow blanks. Validate submitted data again in your app.

The draft is uncontrolled. Pass valid initial digits and change the component key to load a different record, switch format or reset. The demo resets by remounting. The read-only variant displays a TextInput.

## Run

With Node 24, run the following in this folder.

```sh
npm install --ignore-scripts
npx playwright install chromium
npm test
npm run dev
```

The tests check leap days, invalid dates, partial input and century boundaries, then use Chromium to enter dates, correct errors, submit, clear and reset. The browser test also checks read-only and disabled fields.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
