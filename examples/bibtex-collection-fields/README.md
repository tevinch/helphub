# Use different BibTeX fields for two Zotero collections

Better BibTeX can read export preferences from the folder that receives a bibliography. Give each collection a separate output folder. The rules then follow the export destination, so one Zotero item can belong to both collections and appear differently in each file.

1. In Zotero, open **Settings → Advanced → Config Editor**. Search for `extensions.zotero.translators.better-bibtex.preferencesOverride` and set its string value to `preferences.json`. Keep a note of the previous value if you already use this setting.
2. Put [the brief preferences file](./brief/preferences.json) in the folder for the short bibliography. Put [the detailed preferences file](./detailed/preferences.json) in a different folder. Both files are named `preferences.json`.
3. Right-click the first collection, choose **Export Collection…**, select **Better BibTeX**, and save the bibliography in the brief folder. Repeat for the other collection, choosing the detailed folder.
4. To check the difference, put one item with an abstract and tags in both collections. Export both, edit its title and abstract in Zotero, then export to the same two paths again.

| Destination | Value of `skipFields` | Result for the shared item |
| --- | --- | --- |
| Brief | `abstract,keywords` | The exported entry omits the abstract and tag list. |
| Detailed | `""` (empty string) | Better BibTeX includes those fields when the item contains them and the translator exports them. |

Use BibTeX output field names in the comma-separated list. Zotero tags become `keywords` in Better BibTeX. Other export options still apply. A collection exported to a different directory will use the preferences for that destination.

Checked with Zotero 10.0.10 and Better BibTeX 9.0.77 on macOS. The same book was exported from both collections before and after changing its title, abstract and tags. Both files picked up the revised title and retained the publisher. Only the detailed file included the abstract and keywords. The original item kept its metadata and membership in both collections.

[Better BibTeX’s directory override documentation](https://retorque.re/zotero-better-bibtex/preferences/hidden-preferences/#preferencesoverride)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
