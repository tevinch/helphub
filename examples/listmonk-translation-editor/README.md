# Update an existing listmonk translation in the browser

listmonk already includes a Slovenian language pack. Its web editor can load the pack even when Slovenian is missing from the language menu. You can review the current wording, add a missing translation and save the result from a browser.

1. Open the [Slovenian language file](https://github.com/knadh/listmonk/blob/master/i18n/sl.json). Use **Copy raw file** to copy its complete contents. If you have work in progress in the editor, download a backup of that work first.
2. Open the [listmonk translation editor](https://listmonk.app/i18n/). Select **Switch to raw JSON**, replace the contents of the text box with the copied file, then select **Switch to editor**. The heading should now identify Slovenian and show the code `sl`. The `sk` menu entry is Slovak.
3. Select **Pending**. The editor displays English values for missing keys. It also lists values that are intentionally identical in both languages, including abbreviations. Review these in context. In the field for `media.fileTooLarge`, for example, translate the sentence and keep the `{size}` placeholder so listmonk can insert the upload limit.
4. Click outside the edited field, then select **Download raw JSON**. Save the resulting `sl.json`. To continue from this download later, repeat step 2 using your saved file. Choosing a language from the menu loads it over the current draft.
5. To contribute the changes, open the [existing language file](https://github.com/knadh/listmonk/blob/master/i18n/sl.json) while signed in to GitHub, use the pencil to edit it, and replace its contents with your downloaded JSON. Preview the changes and open a pull request. The [project contribution guide](https://github.com/knadh/listmonk/blob/master/CONTRIBUTING.md) welcomes corrections to translations.

## Optional coffee

If this guide saved you time and you'd like to buy me a coffee, thank you. It's entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
