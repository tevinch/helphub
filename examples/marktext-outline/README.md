# Fold every heading in MarkText’s table of contents

MarkText 0.24.0 includes a **Collapse all** button above the heading list. It folds every branch in one click and leaves the document open at its full length.

1. Open [outline.md](outline.md) in MarkText. Under **View**, choose **Show Table of Contents** if the panel is hidden.
2. At the top of the outline, click the overlapping-squares button with a minus sign. Hover over it to see **Collapse all**. The list now shows just **Guide** and **Reference**. The paragraph under **First run** stays in the editor.
3. The tooltip now reads **Expand all**. Click the same button again. Both branches reopen, including **Installation → First run** and **Reference → Commands**.

The command palette also lists **Outline: Collapse All** and **Outline: Expand All**. For a document containing only top-level headings, the bulk button is disabled because there are no branches to fold.

Verified in the packaged macOS release by folding and expanding the sample twice. Each expansion restored all six headings in order. The editor text and saved Markdown stayed intact. The feature shipped in [MarkText 0.24.0](https://github.com/marktext/marktext/releases/tag/v0.24.0).

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
