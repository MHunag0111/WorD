# WorD v5.6.0 — The Economy Update

Upload the contents of this patch to the existing `WorD_v5.4.1_chem_interface` directory. Deploy the original WorD web service and `playword` static site. Leave the root directory, environment and SQL unchanged. Back up `word_state` before deployment. The legacy `/chem/api` maintenance gate is preserved; do not touch the independent CheM services.

## Wallet
Registered Original Mode accounts receive 10 LC per existing XP once, on the first wallet initialization; subsequent eligible XP adds 10 LC per XP. LC is virtual, nontransferable and has no cash value. Wallet fields are stored within the existing profile JSON. No database schema migration. XP/RP balances are not spent by purchases.

## Earn
- Gameplay XP, achievement XP, login XP and XP from earned boxes: 10 LC/XP. Purchased-box XP does not directly generate LC. Existing one-time achievements and level milestones can still award their normal bonuses.
- Eligible match victory: casual 200, standard ranked classic 500, team 400, boss 800/challenger 500. Ranked format multiplier 0.5/0.75/1/1.5/2/3. First daily win +1000; 3 eligible wins in a day +1500; 20 solved rounds in a week +2500. UTC resets. Private games qualify when every player has a distinct linked account; completed matches only, no draws, coop, forfeit, cancelled, or moderation-overridden victories. Maximum 10 rewarded wins per day, 5 per opponent per day. These caps apply to the direct win rewards, not normal gameplay XP. Streak awards are based on eligible rewarded wins and reset on an eligible loss/draw.
- Seven daily login bonuses: 200/400/700/1000/1800/3000/5000 LC. Selected level and first major rank milestone bonuses, new Legendary/Mythic words (300/1000), new collection milestone 2500. Existing rank and level milestones are not granted retroactively beyond the launch XP credit.
- Earned box rewards have a separate 25% LC bonus chance per reward; amounts depend on box type (Common 100–500, Rare 500–1500, Epic 1500–5000, Legendary 5000–15000). Earned duplicate cosmetics also give 50/150/350/750 LC by rarity. Purchased ordinary boxes are opened first within each type and suppress direct LC drops/conversion. They retain existing box rewards including cards; there are no direct RP purchases. No new premium/real-money systems.
- Owner giveaways and gift codes accept the item "1,000 LexiCoins" in units of 1–100 (up to 100,000 LC per recipient per campaign, subject to existing bundle limits).

## Shop
Four ordinary boxes cost 2500/7500/20000/60000 LC. Existing non-arena Fortune cosmetics are sold at rarity-based prices (Rare 15000, Epic 50000, Legendary 150000). A daily selected unowned cosmetic is 20% off. Achievement, event and arena-exclusive cosmetics are excluded. No new Mythic/Ultimate shop items or seasons yet. Transaction history shows the latest 100 entries. Recent purchase references prevent duplicate charges on retries. The server calculates prices, validates identity and saves changes through the existing revision-checked persistence. Production backup and smoke test are still required. Moderation RP corrections do not retroactively claw back LC in this version.
