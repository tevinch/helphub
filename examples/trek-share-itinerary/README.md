# Share a TREK itinerary without the costs

TREK 5.2.2 builds the trip PDF in a temporary print preview. On a desktop Chromium browser you can edit that preview for one recipient. Your saved trip and the next export keep the original figures.

1. In TREK, choose **Export → Document → PDF**. Set the layout, photos and other preview switches as usual.
2. If the cover includes **Cost**, right-click its amount and choose **Inspect**. In the Elements panel, select its enclosing `<div class="cover-stat">`. Moving over that node highlights the amount **and** its label. Press Delete. The other cover figures stay in place. Skip this step when the cover has no cost.
3. In Elements, stay inside the same preview frame. Expand its `<head>` and find the `<style>` containing the trip's print styles. Right-click that **style element**, choose **Edit as HTML**, and insert the contents of [without-costs.css](without-costs.css) just before its closing `</style>`. Keep all the existing CSS. Press Ctrl+Enter (Cmd+Enter on macOS) to apply the edit.
4. Check the preview. The overview loses its **Cost** column, daily headers lose their totals, and stops lose their price badges. A day overview with no Cost column keeps its stop counts. Close DevTools, leave the TREK preview open, and use its **Save as PDF** button.
5. Read through the resulting PDF before sharing it. Prices entered as ordinary text in notes, descriptions, images or plugin sections can still appear. Edit those separately if needed. Share the PDF itself. Reopening the export builds a fresh preview with the costs again.

The day, route, stop count and duration use separate elements from the prices. The stylesheet targets the print document's own elements. The cover step uses its visible label so a trip with no cost total keeps its last statistic.

[TREK print guide](https://github.com/liketrek/TREK/blob/v5.2.2/wiki/PDF-Export.md) · [Day and place markup](https://github.com/liketrek/TREK/blob/v5.2.2/client/src/components/PDF/tripPdfDay.ts) · [Overview markup](https://github.com/liketrek/TREK/blob/v5.2.2/client/src/components/PDF/tripPdfOverview.ts)
The check used a three-page TREK 5.2.2 itinerary. The original PDF contained a $50 trip total, a $42 day total and a $15 stop. The sharing copy omitted all three from its text while keeping the Rome day title, the Colosseum stop, the flight reference and a packing reminder. The check also covered a trip with a priced stop and no expense total.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
