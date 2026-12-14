# Move the start date when the second click goes backwards

Select November 24, then November 23. The calendar now highlights only the 23rd and asks for an end date. Pick the 25th to complete the range.

DayPicker’s [`resetOnSelect`](https://daypicker.dev/selections/range-mode#reset-selection) handles starting over after a completed range. While the range is open, DayPicker sorts the two dates. To tell which one the user picked last, read the second argument of `onSelect` and compare it with the **previous** start.

```tsx
const [range, setRange] = useState<DateRange>();

<DayPicker
  mode="range"
  resetOnSelect
  selected={range}
  onSelect={(next, day) => {
    if (range?.from && !range.to && day < range.from) {
      setRange({ from: day, to: undefined });
    } else {
      setRange(next);
    }
  }}
/>
```

Only an earlier pick during an open range takes the special path. DayPicker still handles a later pick, a second click on the same day and clearing the selection.

## Try it in a form

In a React app, install `npm install @daypicker/react@10.0.3` and copy [TripDates.tsx](./TripDates.tsx) next to your form.

```tsx
import TripDates from "./TripDates";

export default function Search() {
  return (
    <form method="get">
      <TripDates />
      <button type="submit">Search</button>
    </form>
  );
}
```

The example submits `start` and `end` only when both are set. It uses local calendar dates throughout, so conversion to UTC cannot move a selected date into the previous day. If you prefill the range, use local calendar dates at midnight, just like the dates this picker supplies. Remove the demo’s fixed month and disabled date when connecting it to your own availability.

| Try in November 2026 | Expected result |
| --- | --- |
| 23 → 24 | The form includes `start=2026-11-23` and `end=2026-11-24`. |
| 24 → 23 | The old end disappears. The form omits both dates. |
| Then 25 | The form includes November 23–25. |
| 26 → 28 | The disabled 27th makes DayPicker restart on the 28th because `excludeDisabled` is set. |
| Then 28, then 28 again | The first click completes a same-day range and the next clears it. |

Checked in Chromium with React 19.3.1 and DayPicker 10.0.3 in the Asia/Shanghai and America/Los_Angeles time zones. The checks covered the highlighted cells, status text and submitted form values, including keyboard selection and restarting across a month boundary.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
