# Sort a read-only SurveyJS matrix by the labels people see

The sample stores Wrapping as `1` and Express delivery as `2`. Sorting the IDs would put Wrapping first. Click **Extras A–Z** to see Express delivery first, followed by Express delivery, Wrapping. Page two contains Wrapping and the unanswered row.

## Run

Use Node 24.

```sh
npm install
npm run dev
```

## Connect it to a matrix

[main.js](main.js) creates a read-only Dynamic Matrix. [ordering.js](ordering.js) supplies a read-only data source and four external sort buttons. The existing Customer header stays sortable.

- [Column sorting](https://surveyjs.io/form-library/documentation/api-reference/multi-select-matrix-column-values#allowSort) excludes built-in header controls for checkbox and tag box cells. The external buttons call `matrix.sort('extras', 'asc')` or its descending equivalent. They respect the matrix and column sorting settings.
- Set `capabilities: { paging: true, sorting: true }` on your [data source](https://surveyjs.io/form-library/documentation/api-reference/idatasource). In `read`, compare `column.templateQuestion.getDisplayValue(true, value, true)` for each nonempty answer. This uses SurveyJS's display string for the whole selection, including multiple answers. It doesn't change the stored IDs.
- Sort a copy **before** applying `skip` and `take`. This demo uses English collation, keeps ties in source order, and places blank answers last in either direction. For another locale, change the collator and supply the corresponding localized choices.

Use this with fixed choices shared across rows. It handles a complete local dataset with no filters. For a remote source the same ordering needs to run across the filtered results before paging on the server. For row-dependent choice labels, obtain the correct text for each row instead of using the shared template. The demo targets SurveyJS Form Library, independent of the Dashboard renderer.

## Browser check

```sh
npx playwright install chromium
npm test
```

The check uses both directions for Extras (tag box) and Options (checkbox), then the Customer header. It checks two pages per ordering, the source request, original codes, read-only inputs and the rendered multi-answer label. Tested with matching versions of `survey-core` and `survey-js-ui` on 3.5.0 and 3.6.0.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
