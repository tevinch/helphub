# Show articles received through a day in FreshRSS

For an oldest-first feed, add a **|>>** link just before each **Received** date. Click it on October 25 to search for `date:/2026-10-25`. The search includes earlier days and the selected date, subject to the current article filters.

## Try the search first

In Normal view, open a feed, sort by received date with the oldest first, and enter `date:/2026-10-25` in the search box. Substitute a day from your feed. This [built-in search](https://freshrss.github.io/FreshRSS/en/users/10_filter.html) also works if you can't edit the installation.

## Add the shortcut on a self-hosted instance

1. Keep a backup of [app/views/index/normal.phtml](https://github.com/FreshRSS/FreshRSS/blob/1.31.0/app/views/index/normal.phtml) outside the web root. This is a local template change for FreshRSS 1.31.0 and affects everyone using this installation.
2. Inside `<span class="transition-value">`, find the first `<a>` that calls `FreshRSS_index_Controller::transitionLink($this->entry)`. Paste the contents of [through-day.phtml](through-day.phtml) immediately **before** this anchor, outside the favicon conditional. Keep both existing anchors. Only the snippet goes in the template.
3. Reload the feed. On a **Received** line, click **|>>**. Check that the search starts with `date:/` and ends the interval on the day you clicked. The feed, status and order stay selected. Go back and click a different date to change the cutoff.

The shortcut appears only for received-date sorting (`id`) in ascending order. It reads the same timestamp as the heading. In [the controller](https://github.com/FreshRSS/FreshRSS/blob/1.31.0/app/Controllers/indexController.php), an offset of `-1` in ascending order subtracts 86,400 seconds, which can put the cutoff on the wrong date for this use case.

The snippet uses FreshRSS's own search merging and URL formatting. An existing received-date interval can be replaced, while a title filter stays active. The normal read and unread preferences still apply. The link runs a search and performs no bulk read action.

An update may replace the template. Review the insertion point again after upgrading. To undo the change, remove just the added block.

## Check the example

Use a clean FreshRSS 1.31.0 source tree and PHP 8.4 with PDO SQLite and the FreshRSS prerequisites. Keep this example separate from the installation. From this folder run

```sh
php check.php /path/to/FreshRSS
```

The check renders the link, decodes the URL and executes the FreshRSS search condition against five in-memory rows. It checks the previous day, the selected day up to 23:59:59, the following midnight, title filters, repeated rendering and alternative sort settings. It uses whole-second timestamps and the existing FreshRSS date boundary. It doesn't change how FreshRSS handles fractional seconds.

I checked the snippet with PHP 8.4.28 running in WebAssembly. A separate Chromium check followed two links in the rendered date-line fragment and compared both original links before and after the addition. These checks cover the template fragment and query, without a live account or production server.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
