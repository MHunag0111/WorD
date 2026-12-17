# WorD v5.7.0 — Fortune Exchange

Update-only patch based on WorD v5.6.1 Cosmetic Gallery, with the v5.6.0 economy backend.

## Install
1. Back up the existing WorD repository and its `word_state` database.
2. Extract this ZIP and overwrite its paths inside the **existing deployed WorD root directory** (do not create a new version directory).
3. Commit the changed files, then redeploy the WorD backend and static frontend. The backend must also be updated for sales to work.
4. Keep the existing Render root directories, build commands, environment variables, and SQL unchanged. The separate CheM site and service are unaffected.

## Use
- Shop → Exchange: list owned sellable items, choose Sell, adjust quantity (−/+, input or MAX), review the exact LC payout, and confirm.
- Rewards → Boxes & Cards: use the Sell button on an owned card or Surprise Box.
- Shop → Transactions: sale receipts are recorded alongside other wallet activity.
- Unused gameplay and unlock cards, including unused Cosmetic Pass trial cards, can be sold. Activated cards, active trials, permanent cosmetics, titles, crests, achievements and Champion Boxes cannot be sold.
- Sales are permanent; the selected quantity is removed and virtual LC credited. No changes to XP, RP, cosmetics or the 10 LC/XP conversion.

## Prices (normal LC per item)

| Rarity | Card | Unopened Surprise Box |
| --- | ---: | ---: |
| Common | 250 | 1,000 |
| Rare | 1,000 | 3,000 |
| Epic | 4,000 | 8,000 |
| Legendary | 15,000 | 24,000 |

For newly opened purchased boxes, the resale value of their card drops is capped at the originating box's resale price (40% of its shop price). Discounted copies are consumed first when activated or sold; the confirmation displays the exact mixed-copy quote. Purchased unopened boxes are removed before earned copies when sold, preserving the earned-box reward eligibility. Pre-update cards have no historical origin metadata, so existing stock retains normal resale values. Unopened shop-purchased boxes already tracked by v5.6.0 retain their provenance.

The server validates the identity, edition, room/queue status, item ID, quantity, quote and wallet bounds, and uses the existing revision-checked persistence. Recent sale and purchase order references share the existing 100-order replay protection. The UI retries uncertain requests with the same reference. No schema changes.

## Validation
Run `node --test` in the WorD root. Includes exchange unit, HTTP integration, and simulated UI interaction tests. A live browser visual check is still needed after deployment.
