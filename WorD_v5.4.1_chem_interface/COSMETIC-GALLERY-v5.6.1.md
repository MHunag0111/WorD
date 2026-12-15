# WorD v5.6.1 — Cosmetic Gallery

Frontend-only gallery refresh on the v5.6.0 Economy Update backend.
- Eight category tabs with available/listed counters (active trials count as available).
- Responsive artwork cards, rarity, status, preview, and direct equip.
- Existing authorization and saved cosmetics unchanged; public reward cosmetics can be previewed before ownership. Developer-only items remain hidden from ordinary accounts. Emoji avatars remain excluded from Original mode; Kids mode is unchanged.
- Rank crests keep their real rank requirements and highest earned division.

## Deploy
Patch: overwrite these paths in the currently deployed v5.6.0 folder. Keep Render Root Directories unchanged. Full release: upload all three parts into the same `WorD_v5.6.1_cosmetic_gallery` directory, then set both WorD Root Directories to that folder.
Static build: `node build-frontends.js word`; publish `frontend-dist`. Backend build: `npm install`; start: `npm start`. No SQL or environment changes. Keep old CheM API disabled. Backend remains v5.6.0.

Verification: 139 automated tests passed. Static build passed. Isolated Chromium guest UI tested for all categories, counters, previews, direct equip, locked buttons, stored category and mobile viewport; production sign-in and actual deployment untested.
