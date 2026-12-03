# Angular Material selection with one form-model write

Bind the picker to a known user ID and use a writable `linkedSignal` to update the containing assignment. Each changed selection commits the ID, name, and role together. Angular Signal Forms still handles required validation, disabled state, and interaction tracking for the Material select.

```ts
const pickerModel = linkedSignal(
  () => ({ userId: assignment().userId }),
  {
    set: ({ userId }) => {
      const user = users.find(entry => entry.id === userId);
      assignment.update(current => ({
        ...current,
        userId: user?.id ?? null,
        userName: user?.name ?? '',
        userRole: user?.role ?? '',
      }));
    },
  },
);

const picker = form(pickerModel, path => {
  required(path.userId, { message: 'Choose an assignee.' });
});
```

```html
<mat-select [formField]="picker.userId">
  @for (user of users; track user.id) {
    <mat-option [value]="user.id">{{ user.name }}</mat-option>
  }
</mat-select>
```

The linked signal reads the ID from `assignment`. Its setter writes back to that same source, so the getter picks up the committed value. Keep the related fields in this setter when they come from the selected user. If your form also lets people edit the name or role independently, model those editable fields separately.

The custom setter requires Angular 22.1 or later. The example pins Angular 22.3.2 and Angular Material 22.3.0. [Angular linkedSignal](https://angular.dev/api/core/linkedSignal) · [Signal Forms models](https://angular.dev/guide/forms/signals/models)

## Asynchronous results and repeated rows

When a selection carries a name or role from a fetched option, use that option record as the value. [The fetched-assignee example](src/fetched-assignee.ts) binds `[value]="user"` and applies the selected record directly in the linked signal's setter. The search result list can change independently. Keep the selected option available when it falls outside the current results, and use Material's `compareWith` by ID so a fresh response containing the same ID can still match. Each post renders a separate picker, tracked by post ID, and writes back only to that post.

Try the second post first. Search for **Avery**, choose **Avery Kim**, then search for **Robin**. Avery stays selected until you choose Robin. Removing the first post keeps the second post's selection and field instance. The example uses delayed local results; in your app, cancel a superseded request or ignore results that arrive for an older query.

## Datepicker with a date-only model

Keep `[formField]` on the existing `<input matInput [matDatepicker]="calendar">`. Angular's `FormField` works with Material's existing value accessor, so the input and datepicker can continue to handle selection and interaction. In [the date adapter](src/review-date.ts), the linked signal reads a local `Date` from a stored date-only string and writes a new date-only string when the picker changes. This example uses local year, month, and day to avoid converting a calendar date through UTC. The required and disabled rules still belong to the field.

With a custom wrapper, place the binding on the actual input if the wrapper owns the template or can accept the field as an input. A wrapper that needs to host `[formField]` itself must expose a supported form-control contract. [Connect a field to a UI control](https://angular.dev/api/forms/signals/FormField) · [Angular Material datepicker](https://material.angular.dev/components/datepicker/overview)

## Run the example

```sh
npm ci
npm start
```

Open `http://127.0.0.1:4200`. Save an empty selection to see the required message, choose an assignee, and save again. Expand **Field state and write history** to see the full record written for each selection. The demo saves into the page output. Try the two sections below it to check per-post assignments and date synchronization.

To run the browser check, install Chromium with `npx playwright-core install chromium`, then run `npm run build` and `npm test`. To use installed Microsoft Edge, run `PLAYWRIGHT_CHANNEL=msedge npm test` after building.

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
