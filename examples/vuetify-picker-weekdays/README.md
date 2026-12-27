# Give VDatePicker its own weekday labels

When the browser lacks Basque date data, Vuetify 4.4.2 can show an English weekday row even after you provide your own month and header formatters. The calendar asks the date adapter for a whole week of labels through `getWeekdays()`. The native adapter uses `Intl.DateTimeFormat` there.

The small [PickerDates subclass](./picker.js) reads a function from `date.formats` for that row. `weekdayNarrow` is an application convention here. It works because the subclass explicitly looks for it.

## Try it

Use Node 24 in this directory.

```sh
npm ci --ignore-scripts
npm test
npm run dev
```

Open the local URL. The picker starts on Thursday, December 24, 2026. The header reads `og. abe 24`, and 24 sits under `og`. Try the following steps.

- Switch the start of the week to Sunday. The first label changes to `ig` and 24 stays under `og`.
- Pick Tuesday the 22nd, then switch to weekdays only. The output stays `2026-12-22` and the row reads `al ar az og or`.
- Switch to English and back. Change months, select another date and check the output below the grid.

## Adapt it

For just the weekday row, copy the `widths` map, `PickerDates` class and its `VuetifyDateAdapter` import from [picker.js](./picker.js). Keep your existing application messages and date formatters. Set the following options in `createVuetify`.

```js
date: {
  adapter: PickerDates,
  locale: { eu: 'eu-ES' },
  formats: {
    weekdayNarrow: d => ['ig', 'al', 'ar', 'az', 'og', 'or', 'lr'][d.getDay()],
  },
}
```

The array follows JavaScript's Sunday-first `getDay()` order. The adapter asks `startOfWeek` for the first date according to your locale or `first-day-of-week` prop, then calls the formatter for seven consecutive dates. Leave all seven in the result. Vuetify filters them to match `weekdays` afterwards. The `eu-ES` mapping gives the built-in adapter a region for its default week start.

To use another locale, change the locale mapping, locale checks and formatter data together. The class delegates to the built-in implementation for other locales or missing formatters. For a wider weekday row, the example maps `short` to `weekdayShort` and `long` to `weekday`. Full names may need more space than the standard grid provides.

The weekday override alone needs no extra date library. The demo uses the Basque data from date-fns for month names and full day labels, and supplies the title in [main.js](./main.js). Other interface messages use English. Keep your own translation catalog in a localized application.

See [Vuetify's date adapter inheritance example](https://vuetifyjs.com/en/features/dates/#inheritance).

## Verification

The Node tests compare labels with every week in three months, including February 2028. They check all seven week starts, formatter arguments and fallback behavior. Scripted Chromium 159 and Firefox 159 checks verified the date grid, date selection, header, locale switch and navigation across New Year. Chromium returned an empty list for `Intl.DateTimeFormat.supportedLocalesOf('eu')`. Keeping the formatters but removing the subclass reproduced `M T W T F S S` there. Firefox reported support for Basque.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
