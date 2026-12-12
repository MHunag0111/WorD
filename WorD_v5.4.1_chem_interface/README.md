# WorD v5.1.3 — Theme Polish

Deploy `WorD_v5.1.3_theme_polish`. No SQL changes. Corrects mismatched theme button foregrounds and Paper & Ink contrast on dark artwork surfaces. Six new level-unlocked light background cosmetics and five victory effects, with live effects and collection previews. Existing themes, equipped cosmetics, box pools and scoring remain unchanged. Light backgrounds preserve the independent UI style and use dark header/footer text.

# WorD v5.1.2 — Emerald Fortune

Deploy `WorD_v5.1.2_emerald_fortune`. No SQL changes. Emerald Fortune moves from Rare to Legendary in box reward pools and the cosmetic collection. Existing owners retain the same item ID and equipped skin. Tier probability tables are unchanged; the individual item pool and duplicate compensation follow the new rarity. The tile has mirrored gold ornament and emerald current animation in the game and existing previews, with reduced-motion support.

# WorD v5.1.1 — Cosmetic Gallery & Friend Profiles

Deploy `WorD_v5.1.1_cosmetic_profiles`. No SQL changes. Original Mode retires emoji avatars from display and collection totals; saved legacy IDs remain compatible and display as monograms. Kids Mode retains emoji avatars. Existing milestone titles remain earned. The collection gallery now uses actual cosmetic art for owned and locked entries, with full-size previews and server-authorized equip actions. Friend names and View profile open the existing player-inspection dialog using a mutual-friend-only endpoint with public statistics and collection totals; no private account data is returned.

---

# WorD v5.1.0 — Art & Collection Update

Deploy `WorD_v5.1.0_art_collection` using the existing configuration. No SQL migration required. Existing RP, XP, cosmetics, box odds and Boss Fight rules are unchanged.

- Settings → Appearance: seven free UI styles. Signed-in players save a personal preference in their cloud profile; guests save locally. Equipped custom tile and background cosmetics take precedence over default art. Kids Mode is unchanged.
- Home → Collections: account-scoped Lexicon, cosmetic catalog, rarity/search filters, pagination and ten permanent milestone titles. Historic known words are imported from saved word history and achievement unique words; original dates, counts and timings cannot be reconstructed. Future accepted submissions in completed rounds (including improvements) are recorded server-side. Cosmetic trials are not permanent ownership; event, developer, secret and collection-milestone rewards do not block ordinary completion. Milestone thresholds for 50/100 cosmetics exclude milestone titles to avoid circular progression. No collection rewards change scoring, RP, damage or box odds.
- Word rarity is a **game classification**, not a verified universal rarity measure. The 82,488-entry dictionary is unchanged. The compact `word-rarity.txt` is indexed by ascending ASCII dictionary spelling, one base-12 character per word (0–5 = corpus-based band, 6–11 = estimated band). TextBlob 0.19.0 `en-spelling.txt` (derived from public-domain Project Gutenberg books and Wiktionary/BNC frequency lists; see https://norvig.com/big.txt and https://github.com/sloria/TextBlob) covers 22,795 dictionary entries. Count >=30 Common, >=8 Uncommon, >=3 Rare, 1–2 Epic. Unobserved entries are estimates using CMU pronunciation dictionary coverage and length: CMU entries <=5 Uncommon; otherwise <=10 Rare; CMU entries or lengths <14 Epic; other lengths <17 Legendary; other lengths >=17 Mythic. 59,693 entries are labeled estimates. CMUdict attribution is in CMUDICT-LICENSE.txt. No raw corpus counts or pronunciation data are bundled. Definitions use the existing dictionary lookup link, not a bundled definition database.
- Word rarities display at round end; new discoveries receive a brief highlight, with enhanced animation for Epic and above. The results area shows only the current player's personal discoveries.
- Existing account storage uses a single JSONB row; very large collections and many users may increase snapshot sizes. Monitor cloud storage and latency as the player base expands.

---

# WorD v5.0.4 — Boss Endurance & Instant Reward Cards

Deploy `WorD_v5.0.4_boss_endurance` using existing configuration. No SQL migration required.

- Casual and public/private Ranked Boss Fight have no round limit. Only a knockout ends a normal match; simultaneous knockout is a draw. Existing disconnect/forfeit/cancellation handling remains. Ranked HP stays 30 per challenger for each side. Casual hosts select 30/60/90/120 starting HP per challenger (old 5/10/15/20-round HP equivalents); default is 60. Damage remains simultaneous at round end. No change to RP stakes.
- Live HP bars persist across state refreshes, animate the damage drain with a delayed trail and impact feedback, and respect reduced-motion preferences.
- Reveal all / skip animations now displays all actual reward faces at once, with rarity, art, names, descriptions and cosmetic equip buttons, without animation. Rewards are still granted once on the server.

## Previous release

# WorD v5.0.3 — Boss Letter Selection

Deploy `WorD_v5.0.3_boss_letter_selection` using existing configuration. No SQL migration required.

- Casual and public/private Ranked Boss Fight now use Classic secret letter selection before every round. Ranked uses up to four tiles with rotating pickers; casual hosts can choose Auto or 2–5 tiles and toggle duplicates. The number of tiles never exceeds player count. The server auto-fills missing picks after 20s (Ranked) or 30s (Casual). All players race on the same revealed letters. Player-selected puzzles are not guaranteed solvable; no valid answers means zero damage. Existing boss roles, HP, damage, match length, RP rules and other modes are unchanged.

## Previous release

# WorD v5.0.2 — Boss Selection

Deploy `WorD_v5.0.2_boss_selection` using existing configuration. No SQL migration required.

- Private Casual Boss Fight and private Boss Ranked lobbies offer Random, Highest RP, and Manual boss selection. Public Ranked remains random. Manual choice uses public player IDs; host-only, lobby-only, and readiness resets when roles change. Highest RP ties use lobby order. If a manually chosen boss leaves, reselect before starting. Existing RP stakes and match formats are unchanged.

## Previous release

# WorD v5.0.1 — Expanded Ranked Formats

Deploy `WorD_v5.0.1_expanded_ranked` using the existing configuration. No SQL migration required.

- Play with friends → Ranked now includes Original, Team and Boss mode buttons and a match-size selector for Team and Boss. Private Ranked hosts can also change mode, size and intensity in the lobby; changes clear readiness. All participants must agree to the displayed rules before starting. Original private Ranked remains flexible for 2–4 players.
- Public and private Team Ranked support 2v2, 3v3 and 4v4; Boss Ranked supports 1v2 through 1v7. Special Ranked lobbies require the selected exact player count and cap seats accordingly. Public matchmaking isolates modes, sizes and intensities. Casual Team Battle also supports 3v3; tournament remains 4 or 8 players.
- All modes use the same RP ladder and existing six intensities. Existing per-role RP stakes, five-round rules, random server-assigned teams/boss and duplicate teammate answer rules are unchanged. Boss damage multiplier = 0.75 × challenger count; each side starts with 30 HP per challenger. Private matches award RP under the same settlement rules as public matches. No new repeated-opponent farming restriction is introduced.
- Corrected Team/Boss victory headings and private-lobby penalty descriptions. Prior account records and cosmetics are unchanged.

## Previous release

# WorD v5.0.0 — Unified Competitive Expansion

Deploy `WorD_v5.0.0_unified_competitive` using the existing configuration. No SQL migration required.

- Original Ranked, public 2v2 Team Ranked and public 1v2 Boss Ranked use the same existing RP, peak RP, leaderboard and rank crests. Existing private Ranked rooms retain Classic rules; private Team Battle and Boss Fight remain casual.
- All six existing intensities supported. Five rounds, generated puzzles, random server-assigned sides and boss, fixed 75% boss strength (1.5× for 1v2). Team final duplicate answers count once per side, credited to the earliest accepted best answer.
- Hyper reference stakes: Team +60/-30 (maximum +100), Boss +120/-80 (maximum +180), Challenger +80/-40 (maximum +130). Other intensities use existing multiplier divided by 3, rounded once with symmetric sign. Draw/no-answer matches award zero. A quitter loses the mode-specific defeat amount; non-quitters receive zero. RP floor and eligible existing protection cards remain in effect.
- Bonuses on victory: Team streak +10, underdog +10, unique winning-team MVP +20; Boss streak +20, underdog +20, flawless +20; Challenger streak +10, underdog +15, unique winning-side MVP +15, flawless +10. Streak requires three wins; underdog compares pre-match average side RP; flawless requires knocking out the enemy without losing HP. Original rules unchanged (Hyper maximum +135 including Dominance).
- Mode-specific statistics start at v5.0.0 and persist alongside existing data. Match audit records include mode and team/boss outcome. Public queues are isolated by mode and intensity; no new party queue, separate new-mode achievements, skill-range matchmaking or repeated-opponent RP cap in this release.
- 94 automated tests passed, including local API tests using controlled puzzle/timer fixtures. Live deployment and population-level balance remain unverified.

# WorD v4.9.0 — Boss Fight

Deploy `WorD_v4.9.0_boss_fight` using the existing configuration. No SQL migration required.

- Casual Original Mode, 2–8 players. Host selects one boss (default host); everyone else is a challenger.
- Shared solvable three-letter puzzles; best word length per player becomes damage. Challenger damage sums; boss damage is rounded from best word length × challenger count × strength (50%, 75%, or 100%).
- Both sides start with 6 × challenger count × selected rounds HP. Damage is simultaneous. Knock out the other side or lead in remaining HP at the round limit; equal HP is a draw (no damage means no winner). No RP or extra reward multiplier.
- Existing competition cancellation and rematch rules apply.

# WorD v4.8.1 — Live Cosmetic Motion Fix

Deploy `WorD_v4.8.1_live_cosmetic_motion` with the existing configuration. No SQL migration required.

- Keep each in-match leaderboard avatar mounted across the 650 ms state polling cycle; update player status, score, rank and controls separately.
- Replace the avatar only when its actual cosmetic selection changes; retain animation phase across leaderboard sorting where the browser supports it.
- Preserve all cosmetic motion settings and daily login rewards.

## WorD v4.8.0 — Daily Login Rewards

Deploy `WorD_v4.8.0_daily_login_rewards` with the existing configuration. No SQL migration required; login attendance is stored in existing account JSON.

- Signed-in Original Mode players can manually claim one reward per UTC day, without playing a match. Seven distinct login days complete a calendar; gaps never reset progress.
- A deterministic randomized prize lineup is shared each UTC Monday. An active calendar is locked at its first claim and carries over across weeks; a new calendar starts on the next eligible day after completion.
- Rising XP ranges, Common/Rare/Epic Surprise Boxes, and a rotating Rare card; full box inventories receive fixed XP compensation instead. No RP awarded.
- Server-authoritative claims persist with the same account, including across devices; repeat claims cannot award again. Existing Daily Challenge rewards are unchanged.

## WorD v4.7.7 — Living Frames & Emblems

Deploy `WorD_v4.7.7_living_cosmetics` with the existing configuration. No database migration required.

- All 30 drawn emblems have individual signature animations, grouped into Pulse, Royal, Hover, Rotational, Cosmic and Aura families in the profile collection. The classic monogram stays static; emoji remains in the separate avatar picker. Orbit, Astral mandala and Origin sigil include independent animated internal components.
- All 26 decorative frames now have moving SVG linework or expanding inner rails, with synchronized quarter-turn ornament geometry, opposite-side light trails and motif-specific movements. Premium frames retain their richer effects.
- Existing artwork, rewards, unlock rules, equipped selections, account data and reduced-motion controls are preserved (Orbit retains its planet form with a separately moving ring).

## v4.7.6 — Emblem Animation Refinement (historical)

Deploy `WorD_v4.7.6_emblem_animation_refinement` using the existing configuration. No database migration required.

- Removes three legacy glow-only animation rules whose higher CSS specificity suppressed the v4.7.4 movement. Astral mandala now rotates continuously, Celestial sovereign visibly levitates and tilts, and Origin sigil rotates and pulses. Gallery cards, detail previews and equipped emblems share the same renderer. Motion preferences, art, unlock levels and account data remain unchanged.

## v4.7.4 — Animated Cosmetics (historical)

Deploy `WorD_v4.7.4_animated_cosmetics` using the existing configuration. No database migration is required.

- Adds moving frame highlights, premium double trails and corner sparkles, stronger emblem floating/pulsing and rotation for geometric emblems. Frame and emblem effects operate independently in profiles and previews. Plain borders, monograms and emoji avatars remain static; reduced-motion and cosmetic motion settings are respected. Existing art, inventory and unlock rules are unchanged.

## v4.7.3 — Emblem Cleanup (historical)

Deploy `WorD_v4.7.3_emblem_cleanup` with the existing Render configuration and environment variables; update Root Directory if needed. No SQL or database migration is required.

- Removes the redundant Emoji avatar tile from the Profile Emblem collection and its unlock counter. The separate avatar picker and previously saved emoji avatars remain supported. No other cosmetic options or unlock rules are changed.

## v4.7.2 — Cosmetic Collections (historical)

Deploy `WorD_v4.7.2_cosmetic_collections` as the replacement application using the existing Render configuration and environment variables (update Root Directory if deploying under the new folder name). Back up Supabase before deploying. No SQL or migration is required.

- Replaces all seven profile cosmetic dropdowns and the accessory category tabs with independent collapsible collections. All start collapsed and show the current equipped item. Expanded collections retain artwork, locked and equipped states, and preview/equip controls. Titles retain their level tiers and reward title cards; victory animations now have a palette preview and gallery.
- Owned box, official event and developer rewards appear in their corresponding profile collections. The Fortune & Rewards rarity sections, avatar/crest collections, unlock rules, inventory, game modes and account storage are unchanged.

## v4.7.1 — Cosmetic Organization (historical)

Deploy `WorD_v4.7.1_cosmetic_organization` as the replacement application using the existing Render configuration and environment variables (update Root Directory if deploying under the new folder name). Back up Supabase before deploying. No database SQL or migration is required.

- Box & official event cosmetics now appear in four color-coded sections: Common, Rare, Epic and Legendary, in that order. Each section displays owned / total counts; the currently empty Common section remains visible for future collectibles.
- All 28 existing collectibles retain their rarity, artwork, unlock source and equipment controls. Official event items stay in their assigned rarity. Developer Exclusive Collection remains separate and appears only for eligible accounts.
- Display-only change: no changes to reward odds, XP, RP, gameplay, account storage, cosmetic inventory or server authorization.

## v4.7.0 — The Championship Update (historical)

Deploy `WorD_v4.7.0_new_modes` using both upload batches. No new environment variables or database SQL are required. The existing Ranked system and rewards economy are unchanged. Back up Supabase before deploying.

- **Word Royale:** 3–8 private-room players. Solvable generated puzzles, lowest best-word length eliminated; equal positive lengths are ordered by time of the accepted best word. All tied / no answers means replay. Multiple tied lowest players can be eliminated when another player has a better result. Last survivor wins.
- **Team Battle:** 4 or 8 players (2v2 / 4v4), randomly assigned equal-size teams. Five, ten, fifteen or twenty rounds. Each player contributes their longest accepted word length; totals determine the winner. Equal positive totals are a draw; an all-zero match has no winner.
- **Tournament:** 4 or 8 private-room players; randomly seeded live single-elimination bracket. All unresolved pairs solve the same generated puzzle each stage. Compare best length, then the time the best answer was accepted; exact ties and double no-answer pairings replay. Winners of completed pairs wait until the stage resolves. Host advances rounds. Spectators and eliminated players can watch. No Ranked RP or automatic tournament prizes; the existing official giveaway manager can distribute prizes manually. Brackets are room-local and not persisted after room expiry or a restart.
- New competition formats use fixed solvable puzzles, no modifiers or speed score bonus, and no skip voting. Unfinished competitions cancel without awarding victory when an active participant leaves or disconnects for 45 seconds. Already-earned round XP is retained. Normal gameplay XP rules apply. The server uses its own timestamps, so latency can affect speed tie-breaks.
- Time Bomb, Word Duel, Co-op and Escalation are retired and rejected for new rooms. Classic, Blitz, Vocabulary Master, Survival, Solo Practice, Daily Challenge, Kids and Ranked remain available.
- Accepted best word is clearly displayed immediately beneath the puzzle tiles, updates only on an accepted improvement, stays private during the round and resets each round.

The sections below are historical release notes; older mode lists and deployment instructions describe older versions only.

## v4.2.2 — Time Bomb Input Fix

Deploy `WorD_v4.2.2_bomb_fix` from both upload batches. Active Time Bomb players can type and check letter rules while waiting for their turn. Submit is enabled only for the current bomb holder; the server still rejects out-of-turn submissions. Drafts remain local and are preserved across turn updates. No scoring, reward, account or database changes.

## v4.2.1 — Developer Collection

Deploy `WorD_v4.2.1_developer`. The six developer cosmetics are automatically available only to the verified account matching `WORD_ADMIN_ACCOUNT_ID`. They are role-based, cannot be gifted or rolled, and do not modify XP, RP or inventory. If ownership changes, the old account no longer has access and its developer look is sanitized on output. Existing event cosmetics must still be earned via official giveaways. No new environment variables or SQL.

## v4.2.0 — Official Rewards

Deploy `WorD_v4.2.0_official_rewards` from both upload batches. Back up the Supabase `word_state` row first. No new environment variables or SQL commands are needed. Do not downgrade after creating campaigns: older code does not understand the new private giveaway journal.

- Open the owner dashboard → Official Rewards / Giveaway Manager. Create a named draft with a message, choose any of the 10 box types, 18 cards or 28 collectible cosmetics, and set quantities (max 100 total items per recipient; cosmetics once each). Choose a global direct giveaway (snapshot of registered accounts at publication), selected accounts, or code redemption (public or selected accounts). Set an optional activation date, expiration date and redemption limit (1–20,000 or unlimited). Leave a code blank to generate a cryptographically random one on the server. Review and publish the draft. Published bundles and codes are immutable; pause, resume, terminate or duplicate as a fresh draft.
- Players sign in to Original Mode, open Official Gifts & Giveaways, and enter the code or claim a direct gift. Only one claim per campaign/account; rewards are saved server-side, and uncollected overflow remains in the inbox even after expiration or termination. Existing box timers, storage limits and card usage rules still apply. No direct XP/RP grants. An already owned gifted cosmetic is fulfilled without extra XP. Owners cannot privately gift themselves or redeem a code they created; they may claim global direct giveaways under the same conditions as the community.
- Six official-event cosmetics (Founding Player title, Genesis emblem, Anniversary Radiance frame, Fortune Festival banner, Developer’s Tribute tile skin, Eternal Legacy background) are obtainable only from campaigns, not random box drops. Existing 22 box collectibles and probability distributions are unchanged.
- Campaign serial numbers, redemptions, deliveries and state changes are retained in a private journal alongside profiles in the same cloud revision. Code attempts are limited to five per minute per signed-in account in the running server. As with the existing ranked journal, this assumes a single authoritative Render instance; a person with database access can still alter records. Production Google/Supabase testing must be performed after deployment.

## v4.1.6 — Crest Harmony

Redesigns Opal, Topaz and Crystal I–V; centers Emerald numerals; adds compact integrated numeral shields to Copper, Iron, Quartz, Obsidian and Overlord. Exact-count gem rows retained. All other rank assets, game mechanics, accounts and progression unchanged. Deploy `WorD_v4.1.6_crest_harmony`.

## v4.1.5 — Unobstructed Crests

Removes the oversized opaque division overlays from all 93 numbered rank crests. Restores original ornamental artwork and uses direct numerals with a dedicated, exact-count gemstone row. Existing engraved ornament details are preserved where they belong to the underlying art; the newly approved Legendary III illustration is used as supplied. Opal and Topaz retain the approved family styles; Omega is unchanged. Rank thresholds, player accounts, XP, RP, rewards, and integrity functionality are unchanged. Deploy `WorD_v4.1.5_crest_glow`; no new SQL or environment variables.

## v4.1.2 — Chest Art

All ten reward chest types now use original illustrated WebP artwork, with separately animated lid and body regions. Relaxed and Tactical are themed variants of the supplied artwork. Existing timers, rarity probabilities, rewards, inventory, account data and integrity controls are unchanged. Deploy `WorD_v4.1.2_chest_art`; no new SQL or environment variables.

## v2.3.1 — Crest restoration

Lexicon, Ascendant and Immortal use uncropped artwork recovered from the original rank chart, on padded 512 × 512 transparent canvases. Rank asset URLs are cache-busted. Gameplay, accounts and progression are unchanged.

## v2.3 — Larger casual rooms

- Up to 8 casual players (including Kids), plus 12 spectators; Ranked stays at 2–4 and Word Duel at 2.
- Original player-picked casual rounds: Auto uses min(active players, 4) base tiles. Host may set 2–5 base tiles, clamped to active players. Existing Wildcard and Mystery modifiers can add tiles. Solo, Kids and Escalation retain their generated-puzzle settings.
- With fewer tiles than players, secret pickers rotate each round; every active player can answer. In larger or reduced-picker rooms, missing picks are filled automatically after 30 seconds. Impossible combinations are still possible.
- Legendary crest replaced with padded transparent artwork. No database migration needed.

# WorD v2.2.1 — Animated Profile Banners

Five new animated profile banners from Level 45 to 100. Existing banners and unlock levels are unchanged. The Banners gallery previews locked and unlocked designs; equip unlocked banners from either the gallery or profile selector. Effects also appear on inspected profiles and reward previews. The existing motion toggle and reduced-motion preference disable the decorative animation. Kids Mode, XP/RP, cloud storage and database schema are unchanged. Deploy `WorD_v2.2.1_banners` with existing environment variables.

# WorD v2.2 — Animated Cosmetics

Original mode: 10 new tile skins, 10 new backgrounds, animated options starting at Level 45, animated selected existing high-tier frames and emblems, full tile/background preview gallery, and a local cosmetic-motion toggle. Reduced motion is respected. No changes to XP/RP, cloud schema, dictionary or Kids Mode.

# WorD v2.1 — Kids Progression

Kids Mode now accepts the full Original dictionary; curated familiar words remain the source of puzzles, hints and recommendations. Every correct answer earns 10 Kids XP, with 50 XP to Level 2 and +5 XP per successive level. Progress is saved locally by nickname, with server-confirmed answer counters to avoid duplicate credits on polling or refresh. It is separate from Original XP/RP, does not unlock cosmetics, and does not sync across devices. Existing private rooms support 2–4 players, spectators, stars and explicit winners/ties; no Ranked. The full dictionary is not a child-content filter: advanced or mature vocabulary submitted by another participant may appear in results. Deploy `WorD_v2.1_kids_progress`; no new environment variables or SQL.

## v2.0 — Historical Kids Mode release

Use the Original / Kids switch at the top of the homepage. The selected edition is saved when you use the switch. Leave an existing room before switching. Kids invitations include the edition in the URL. Kids and Original rooms are separate; join the correct edition when using a room code.

Kids Mode: private rooms (including spectators), Solo Practice, and a separate deterministic five-round Daily Challenge. The server generates solvable puzzles from a curated vocabulary list (including common plurals and verb forms). Two letters in Easy; three in Challenge. The original endpoint/interior letter rules still apply. Choose 60, 90 or 120 seconds and 5, 10, 15 or 20 rounds; Daily uses two letters, 90 seconds and five rounds. Each correct answer earns one star. A hint displays an example word's first and last letters and length. Solo rounds end immediately after a correct answer; multiplayer rounds end when all participants answer or the timer expires. The game reveals possible answers at the end. No first-answer speed bonus or modifiers. Stars are match-only. In v2.1 separate local Kids XP was added; Kids Mode does not update existing Original Mode account or guest statistics.

Use a fun nickname and private room codes with family or known friends. Kids Mode hides account and ranked/cosmetic profile controls, avoids external dictionary links, and does not require sign-in. A previously signed-in browser retains its existing session, but Kids games do not award Original progression and other players cannot inspect its public account profile in Kids rooms. This is a simplified vocabulary edition, not age verification, content moderation or a parental-control system.

Deploy folder `WorD_v2.0_kids` using the same existing Render environment and database. No SQL migration is needed beyond v1.9. Run `npm test` to check all modes, including the Kids vocabulary, hints, guaranteed puzzles, role isolation and progression protection. Browser interface and live hosting still require validation.

# WorD v1.8 — Spectator mode

Private casual and private ranked rooms support 2–4 competing players (2 in Word Duel) and up to 12 spectators. Use Join as spectator on the homepage to watch an existing room, including a match already in progress. In a lobby, choose I’m ready or Spectate; a spectator may select Join as player · Ready if a playing seat is available. The last player cannot switch to spectator, and spectators cannot become players during a match. The host transfers to another player if the host switches roles. Spectators see revealed letters, the timer, leaderboard and round/final results, but cannot submit letters/words, vote, control the game or earn match XP/RP. Public ranked matchmaking and solo modes do not accept spectators. The community snapshot reports connected players and spectators separately. No database changes are needed.

Deploy: upload the `WorD_v1.8_spectate` folder to GitHub and set the Render Root Directory to `WorD_v1.8_spectate`. Preserve all environment variables.

---

# WorD v1.7.2 — Title collection

20 additional XP-based titles, 26 total, through Level 100. Existing titles and unlock levels are preserved. New titles appear in the profile title selector and both reward notifications when earned. Already-qualified players can equip them immediately. No database changes. Upload `WorD_v1.7.2_titles` and use that exact Render Root Directory; retain all environment variables.

# WorD v1.7 — Legendary accessories & rank previews

Adds 15 ornamental frames and 18 line-art emblems; existing cosmetics retain IDs and unlock levels. New unlocks are XP-level based through level 100. All 25 illustrated rank crests plus Omega have preview dialogs, accessible without entering ranked matchmaking. All new cosmetics participate in the existing reward announcements. No database changes required.

# WorD v1.6.2 — Transparent rank crests

All 25 illustrated rank assets now use transparent WebP backgrounds across rank cards, player profiles, leaderboards, avatar collections and reward ceremonies. Omega remains a text symbol. The original rank reference chart is unchanged. Existing artwork was processed rather than redesigned; some faint glow or matte may remain at edges.

**Upgrade:** extract the ZIP, upload the entire `WorD_v1.6_badges` folder to the GitHub repository root, commit to `main`, and set Render Root Directory to `WorD_v1.6_badges`. Keep `npm install`, `npm start` and existing environment variables unchanged.

- Full-screen level-up and ranked promotion ceremonies with animated rewards, confetti, actual accessory previews and rank crests.
- Existing Progress updates remain visible after dismissing the ceremony. Ordinary XP and RP changes continue to appear in the feed without a full-screen interruption.
- Ranked ceremonies wait for match completion; casual ceremonies appear on results, but yield and requeue if a new active round begins. Continue or Escape dismisses a ceremony. Reduced-motion preferences are respected.
- Reward notifications are session-local; existing cloud and guest progression, dictionary and SEO are unchanged.

# WorD v1.4 — Modes, modifiers and progression

A dependency-free Node.js game for 2–4 players or solo practice. This release replaces the earlier small v1.1 patch.

## Update your existing Render deployment (browser only)
1. Unzip the release. On GitHub open the existing repository's root, where the `WorD` folder already lives.
2. Choose **Add file > Upload files**. Drag the new `WorD` folder from the extracted archive into the repository root. Confirm paths are `WorD/server.js`, `WorD/public/index.html`, etc., not `WorD/WorD/server.js`. Existing paths are replaced in the new commit. Commit to `main`.
3. In Render, retain the existing settings: Node, root directory `WorD`, build `npm install`, start `npm start`. Auto-deploy or choose Manual Deploy > Deploy latest commit. Wait for the service to show Live, then open the same site and refresh. Old active rooms will be cleared on restart. No Node installation on a player's device is required.

## Rules and modes
Choose a secret A–Z letter; reveal occurs after all active players lock in. A valid word consumes two selected letter occurrences at its endpoints and all remaining occurrences in the interior. Extras are allowed; repeated letters require separate positions.

- Classic: best word length + first valid answer bonus; improve your word until the timer ends.
- Blitz: first valid answer immediately ends the round and earns 1 point.
- Vocabulary Master: only the longest valid answer earns length points; ties each receive their length points.
- Survival: three lives, lose one when missing a solvable round; no penalty for a dictionary-impossible round. Eliminated players spectate. Last remaining survivor wins; if the selected round limit is reached or all remaining players are eliminated together, lives then score determine the winner(s). Scoring uses Classic rules.
- Solo Practice: generated solvable puzzles with 2–4 letters; Classic scoring including the selected first-answer bonus, with no opponent. Select solo letter count on the home screen.

Defaults: Classic, 30 seconds, 10 rounds, repeated letters allowed, +5 first-answer bonus. Host can change timer (15/30/45/60/90 sec), rounds (5/10/15/20 or unlimited), repeats, and bonus (0/3/5/10) in the lobby; doing so resets readiness. Speed bonus is not used in Blitz or Vocabulary Master. Duplicate-disabled selections reject a letter already locked without revealing other choices. Strict majority of active players can vote to skip only before any valid answer. The host can end a match after a round; the final screen lists winners and allows rematch. Rematch resets scores and returns multiplayer players to the lobby.

All rounds display a dictionary solution count and up to 18 examples (short and long); zero matches means impossible **within the bundled dictionary**, not necessarily in all English. The existing dictionary is derived from Hunspell/SCOWL and CMU pronunciation dictionary and may include obscure terms or miss valid words. See licenses. No external dictionary service is required.

## Connection and limitations
Session survives refresh or temporary disconnection in the same tab. Host transfers automatically after 45 seconds of inactivity or explicit departure; the host can remove inactive players after 45 seconds. Removing or losing a player mid-round restarts that round without awarding points; fewer than two remaining multiplayer participants ends the match. New players can join only in a lobby. Server memory is ephemeral: restarting Render or waiting past room expiration (two hours since last activity) clears sessions. Run a single instance. Audio requires a browser interaction; mute is saved locally. Reduced-motion preferences are respected. Nicknames use text rendering; server validates permissions, phase tokens, word rules and settings. Basic request and room limits are included, not a comprehensive security audit.

## Local development and tests
Node 18+; `npm start` then open `http://localhost:3000`; `npm test` runs automated server integration and rules tests. No external runtime dependencies. Browser JS syntax and element references were checked; interactive browser testing was blocked by the test environment's navigation policy. Perform a short live test after deployment (create/join, ready/start, round, results, rematch, solo). This package is not deployed by itself.

## v1.4 expansion (supersedes the v1.1 deployment and mode details above)

**Deployment:** extract the v1.4 archive. Upload the entire `WorD_v1.4` folder from the repository ROOT (not inside an existing folder). In the existing Render service, change Root Directory to `WorD_v1.4`, keep Node, `npm install`, `npm start`, and the Free plan. Save and deploy latest commit if necessary. The same public URL is retained. If reverting, select the previous root directory `WorD 2` (your v1.1 folder). No player-side installation. Ensure active matches are finished before redeploying.

New modes:
- Time Bomb (2–4): players take turns with a shared timer and no repeated answers; one point per accepted word and one bonus point for each player not holding the bomb at timeout on solvable rounds. Start player rotates each round.
- Word Duel (exactly 2): start with 100 HP each. At round end each player's best word length plus any speed bonus deals damage to the other. At 0 HP or the round cap, higher remaining HP wins; ties share victory.
- Co-op (2–4): everyone submits unique words simultaneously. One point per unique word, with shared team total.
- Escalation (2–4): computer-generated solvable combinations start at two letters; after any solved round, add one letter, capped at eight. Classic scoring. No secret letter selection in this mode.
- Daily Challenge (solo): deterministic five puzzles per UTC date, 30 seconds per puzzle, length scoring only. Replay permitted, personal best stored in browser, copy final result to share.

Modifiers are optional; as of v1.4.3 they can be combined. Wildcard adds an extra letter tile that can represent any letter and consumes its own position. Mystery adds a letter halfway through; answers are accepted only after the reveal. Forbidden chooses an extra letter not among the selected letters. Minimum requires at least six characters. Combo adds +1 per preceding consecutive solve (capped +5); Underdog adds +2 for players tied for last when scores differ; Double Points doubles awards every fifth round. Modifiers apply to Classic and Solo; the first four also apply to Vocabulary Master and Survival. Other modes disable modifiers. Modifiers can create dictionary-impossible rounds; results indicate this and Survival preserves lives. Daily rules are fixed.

Live condition checker uses the same occurrence and endpoint rules as the server; dictionary validation remains server-side upon submission. Difficulty is based on the filtered solution count (0 impossible, 1–5 extreme, 6–25 hard, 26–100 medium, above 100 easy). Results link to external dictionary definitions rather than bundling definitions. The dictionary may include obscure entries or omit valid words.

Progression is local to the browser, not a server account. 100 XP per level, +10 XP plus earned points per solved round, +5 XP for first answers, +25 XP for a multiplayer match win. Earn extra avatars, titles, tile colors, backgrounds and victory palettes. Local round results, XP, stats and vocabulary collection are saved in localStorage; clearing browser data or using another device loses or separates progression. Results must be observed by the browser to be recorded. No public rankings, accounts, cross-device sync, purchases, or shared persistent statistics. Daily results are copyable text, not server-verified scores.

Testing: npm test covers original functionality plus the new modes, daily determinism, and all seven modifiers. HTML ID checks and client JS syntax checks pass. Interactive browser testing could not be completed because the test environment blocks localhost navigation. Live smoke testing after deploy is recommended. The game still uses ephemeral room storage; redeploys clear rooms.

## v1.4 Ranked Edition (1.4.1)
Public ranked matchmaking for 2–4 players (choose queue size). Fixed Classic rules: five 30-second rounds, 20 seconds to pick letters, automatic random letter if missed, automatic round advancement. Casual private games never award RP; private ranked rooms use the same rules and RP as public ranked matches. RP is server-calculated: first +30, intermediate places +15/+5, last -15 (minimum zero). Ties average occupied placements; scoreless matches have no RP changes. Sole winners gain +5 RP for a three-or-more win streak and +5 for beating a player with higher pre-match RP. An interrupted match penalizes players who leave or time out by -15; others receive no RP. Queueing is by player count, not rating. The 25 original crest names and artwork are included, with 85 divisions (100 RP per division), plus Omega for unique #1 at 8500 RP or above. The chart did not include Omega artwork, so an omega glyph is used.

Ranked identity is an anonymous random bearer token stored in the browser; it is not a password-based account and cannot be recovered if browser storage is lost. This prototype is not resistant to alternate-account boosting. By default ranked records are server-memory only: free Render restart/redeploy clears them. For durable single-instance storage, configure RANK_DATA_FILE to an absolute path on a mounted persistent disk (parent directory must exist). Do not commit ranking data or secrets to GitHub. No database is automatically provisioned. A production-wide global ladder requires durable storage, account recovery and anti-abuse controls.

Deploy from the repository root folder `WorD_v1.4_private_ranked`, then set Render Root Directory to that exact folder. Keep existing npm install and npm start commands. No new dependency or local installation.

## v1.4.2 — Private Ranked Rooms
Choose Casual or Ranked before creating a private room. Casual retains all configurable modes. Ranked uses fixed Classic rules: 5 rounds, 30 seconds, +5 first-answer bonus, duplicate letters allowed, no modifiers. Friends join by room code or invitation URL and see the room type before pressing Ready. Ranked guest profiles are created automatically when needed. Both public and private ranked matches use the same server RP and leaderboard. Leaving before the match begins has no penalty; leaving/disconnecting after it starts uses existing forfeit rules. The host can rematch when all original players remain connected. A ranked identity cannot participate in two ranked rooms at once. Use separate browser profiles/private windows for different players on the same device. Public matchmaking remains available. Private ranked rooms intentionally allow repeat opponents, so the leaderboard is for friendly competition and is vulnerable to collusion/boosting. No changes to the free Render storage limitation: RP may reset upon restart or redeployment unless persistent storage is configured.

## v1.4.3 — Modifier checkboxes
Choose any compatible combination of modifiers with independent checkboxes. Classic and Solo support all seven; Vocabulary Master and Survival support the four puzzle modifiers. Other modes and Ranked remain fixed. Combo and Underdog bonuses apply before Double Points. Mystery cannot reveal the forbidden letter. Existing single-modifier API requests are accepted. Upload the `WorD_v1.4_checkboxes` folder at repository root and select it as Render Root Directory.

## v1.5 Account & Cosmetics update
See [SETUP-v1.5.md](SETUP-v1.5.md) for the current Google sign-in, database, migration and deployment instructions. Older deployment notes below describe earlier releases.

### v1.5.1
Public profile inspection (click player names), earned rank crest avatars, peak RP tracking and explicit sign-in configuration status. Account stats and cosmetics use the existing cloud storage; no database schema change is required. See SETUP-v1.5.md.

## v1.5.3 — Minimal favicon edition
Based on v1.5.1. Original header retained; browser favicon and Apple touch icon added. No account or database changes. Set Render root directory to `WorD_v1.5_favicon`.


## v1.5.4 — Search visibility

Deploy this folder (`WorD_v1.5_seo`) on the existing Render service. Keep the existing cloud environment variables and database. This version adds Google Search Console verification, homepage metadata, canonical URL, public game instructions, a sitemap, robots.txt, and a social sharing image. After deployment, verify the URL-prefix property `https://word-p3p5.onrender.com/` in Search Console, submit `sitemap.xml` in Sitemaps, and request indexing of the homepage through URL Inspection. Retain the verification tag in future releases. Google determines whether and when to index the site. Invite URLs are marked noindex.

## v1.6 — Dictionary & progression polish

The offline dictionary now contains 82,488 playable entries. See `DICTIONARY-POLICY.md` for the criteria, additions, exclusions and limitations. All modes use the same refined lexicon; previously recorded results are untouched. Existing daily puzzles and solution counts may change when the lexicon changes. Results cards show the player's round XP; a dismissible, session-local progress feed announces earned XP, level-ups, each newly unlocked cosmetic, RP changes, rank promotions/demotions and newly earned rank crests. It uses changes in existing authoritative cloud profiles (or browser guest XP/server guest rank) and does not re-award rewards. Existing storage keys, Google OAuth and Supabase settings are unchanged. The feed itself is not a persistent notification history. Upload the top-level `WorD_v1.6` directory, then set Render Root Directory to that value. Keep existing environment variables. Google verification and SEO routes remain unchanged.

### v1.8.1 — Progression and home layout
- Gameplay-first home: nickname, room creation/join/spectate, solo and daily play first; ranked arena next, then settings/modifiers and cosmetics; live community snapshot at the bottom.
- 26 existing titles grouped into Beginner (1–9), Advanced (12–28), Epic (30–55), Mythic (60–85), Divine (90–100). Color-coded title collection, profile, inspection, multiplayer and reward displays. No unlock changes.
- Scrollable RP track: 85 divisions and conditional Omega at 8,500 RP plus unique #1. Milestones show current rank, achieved divisions and RP remaining; click for original crest previews. RP track follows current RP, not peak RP or permanently earned crests.
- No database migrations or environment variable changes required.

### v1.9 — Scaling XP and RP
- XP to move from Level L to L+1 is `100 + 10*(L-1)`. Level 100 requires 58,410 cumulative XP. Levels continue beyond 100; current cosmetic catalog still ends at 100.
- RP to move from zero-based division index i to the next is `100 + 5*i`. Legendary begins at 25,830 RP; Omega requires 26,350 RP and unique server-wide #1. XP and RP earnings per round/match are unchanged. The RP timeline and XP bars use the new thresholds.
- On first startup existing server profiles are converted once, preserving level, division, proportion of progress within the current interval (rounded down to a whole point), peak-rank crest ownership and order of RP including Omega. Browser guest XP is converted on next page load. Version markers (`xpCurve:2` in stats and `rpCurve:2` on ranked profiles) prevent re-conversion. Point totals may increase on migration; this is a rescaling, not earned match rewards.
- Existing database schema and environment variables remain unchanged. Back up the `word_state` row before deployment. Do not roll back to an earlier build against the migrated data without restoring the pre-upgrade backup: older builds interpret the new points under the old curve.
- Deploy the `WorD_v1.9_scaling` folder. The homepage layout, rank artwork, title tiers, spectator mode and SEO verification are unchanged.

## v2.3.2 — Account usernames
Signed-in players can change their public display name in the WorD account panel. Names are non-unique and the existing Google-linked account identity stays unchanged. Changes must be made outside active Original rooms and ranked queues. The new name is stored in the existing profile, becomes the default room nickname and is used in future ranked matches. Existing casual nicknames remain editable. Kids progress stays separate. No database migration is needed.

### v2.4 chat
- Open Community chat on the Original homepage after Google sign-in. Private Original Casual room members (including spectators and guests) can open Room chat in the lobby and between rounds. Chat is disabled in Kids Mode and Ranked rooms.
- Both channels retain at most 80 messages for up to one hour in server memory; restarts clear them. Chat is polled only while its panel is open and the page is visible. The server enforces message length, rate limits, duplicate-message checks and basic contact/link filtering. Local mute is not a report or moderation service; public chat requires active operator moderation before broad release. Do not share private information.
- No database migration or new environment variables required.

### v2.5 — Division crest expansion
- 93 divisions across 25 rank families, plus exclusive Omega (minimum 30,690 RP and unique #1). Lexicon, Ascendant, Immortal and Legendary now have I–III. Existing five-division families keep I–V.
- 94 separate 512×512 transparent WebP images. Rank previews, timeline, leaderboard, player profile and promotion art use the actual division. Previously earned family avatars remain equipped and show the highest earned division; individual division previews do not grant locked avatars. The original rank chart remains archival.
- 51 generated I–III crest designs and one generated Omega; 42 additional variants derived from the original crest artwork or generated III artwork, with custom numeral plaques and increasing decoration. All assets receive padding; original design sheets may contain edge-truncated faint glow.
- Migration `rpCurve:3`: old single-division endgame ranks map to the new division I, preserving fractional progress and peak; old Omega-threshold balances map to the new threshold. Lower rank RP, XP and other data are unchanged. Back up `word_state` before deploying; do not roll back to v2.4 without restoring the pre-migration backup.

## v2.6 — Owner moderation

1. Deploy both upload batches (same `WorD_v2.6_admin` root directory). Leave existing Supabase, Google, and session variables unchanged.
2. Sign into your own Google account on WorD, expand **Account ID** under the account panel, and copy your ID.
3. In Render > WorD > Environment add `WORD_ADMIN_ACCOUNT_ID` with that exact 64-character ID. Save and deploy. Reload WorD; **Owner dashboard** appears only for the matching signed-in account. The role is disabled if the variable is unset or malformed. Changing a username does not change the role.
4. The dashboard lists registered accounts, room members, recent chat and the last 300 moderation actions. Kicks, bans, unbans, chat restrictions, restorations and message deletion require a reason. Bans and chat restrictions can last one hour, one day, seven days, thirty days, or indefinitely. Owner permissions are checked server-side; no admin powers to modify game scores, XP, RP, unlocked items or completed results. Admin actions are blocked while the owner is participating in an unfinished match. Removing a participant from an unfinished match cancels the match without match rewards or RP changes; XP earned in earlier completed rounds is retained. Guests can be kicked but may rejoin; account bans do not block anonymous play or new accounts. No IP/device bans. No schema change; sanctions and audit metadata are saved alongside Google profiles in the existing protected Supabase state. Chat content remains temporary; deletion does not archive the message text. No player-report or appeal system yet. Keep a database backup and do not roll back to a pre-moderation server if sanctions need enforcement.

## v2.7 — Friends
Signed-in Original Mode accounts can exchange friend requests using Account IDs, accept/decline/cancel, remove friends and block/unblock requests. Friend graph persists in existing profile JSON; no SQL or environment changes. Maximum 100 friends, 30 incoming/outgoing requests, 200 blocks and five request attempts per minute. Approximate presence expires after 45 seconds; visible pages refresh every 15 seconds. Blocking affects friendships only, not chat. No direct messages or invitations in this release.

## v2.8 — Administrator profiles and direct support
Click registered account names in the owner dashboard, live room list or recent chat to inspect rank, cosmetics, public lifetime statistics, live room memberships and moderation history. Guest room members remain kick-only. Apply or reverse bans and chat restrictions, or kick from a room, from the profile. Official private messages are stored in the target profile; a player can reply after staff initiates a thread, including when banned or chat-restricted. Threads are limited to 50 visible messages and 30 days, with rate and contact-information filters; old entries are removed on subsequent writes. Staff messages are audited without copying contents into the audit log. No new environment variables or SQL; retain WORD_ADMIN_ACCOUNT_ID. No direct player-to-player messaging or Kids Mode support chat. No live browser verification performed.

## v2.9 — Player reports
Signed-in Original Mode players can report registered profiles, current room players/spectators (including guests), friends, and chat messages. Chat evidence is captured by the server from its temporary history. Owner-only reports inbox: click the subject or reporter to inspect, apply existing moderation separately, then resolve or dismiss with a reason. No automatic sanctions. Five reports per 24 hours, 30 retained per reporter, duplicate pending reports blocked; closed reports visible for 90 days, pending reports retained. Report content and review status are saved with profiles; expired closed entries may remain until the reporter submits again. Guest reports identify a room participant rather than a permanent account. No new SQL or environment variables.

## v3.0 — Ranked Intensity
Six ranked formats, all five Classic rounds with +5 first-answer bonus, repeated letters allowed and no modifiers: Relaxed (60s, ×0.5 RP), Tactical (45s, ×0.75), Standard (30s, ×1), Rapid (20s, ×1.5), Blitz (15s, ×2), Hyper (10s, ×3). Ranked Blitz refers to the timer format, not the Casual Blitz game mode. The server applies the format multiplier to existing placement RP (including ties and winner bonuses), with symmetric rounding to nearest integer, halves away from zero, and a minimum RP balance of zero. Forfeits use the same multiplier on −15; other players gain no RP if the match is interrupted by a forfeit. All-zero matches award no RP. Full winner bonuses can yield up to +120 RP in Hyper. XP and existing RP thresholds are unchanged. Public matchmaking isolates both format and player count; private lobby hosts can change format before start, resetting all ready states and invalidating stale confirmations. All players must ready up again. Match timers and stakes are locked after start. Moderation cancellation remains RP-neutral. The existing report and audit systems are retained; no automatic collusion/boosting detector is added, and shorter formats offer much faster RP progression. Existing accounts, 94 rank crest assets and Supabase schema remain unchanged. Deploy from `WorD_v3.0_ranked_intensity` with both upload batches committed before changing Render Root Directory.

## v3.1 — Ranked Arenas
Six original vector backgrounds, named arena selection cards, themed ranked rooms and spectators, nonblocking first-round entrance animation and sound, themed timer colors and final-five-second warnings. The equipped background returns on leaving the room. Existing mute, motion and reduced-motion preferences remain supported. Server timers, RP, XP and all rules are unchanged. Deploy from `WorD_v3.1_ranked_arenas` after both upload batches are committed. No database or environment changes.

## v3.2 — Weekly Daily Challenge
A Monday–Sunday UTC calendar marks today's date, completed challenges and weekly progress. Finish all five rounds (no minimum score) on each of the seven dated challenges to receive an automatic +150 account XP, once per week. Completion and bonus receipts are saved with the existing Google profile; guest checkmarks are local and do not earn the account bonus. Kids Mode is unchanged. Previous best scores remain, but old records cannot certify five-round completion, so checkmarks start with this release. A challenge begun before UTC midnight can finish the following day; rematches use the current UTC date. No new SQL or environment settings.

## v3.2.1 — Streamlined homepage
The perfect-week reward is now +500 account XP. Already-paid weeks retain their original reward amount and cannot be claimed twice. Original Casual settings and modifiers are now configured in the host waiting lobby; Solo Practice uses the existing defaults and the letter-count selector next to the play buttons. Kids retain their practice timing and round-count controls in a compact expandable section. Daily puzzles remain fixed.

## v3.3 — Achievements

Deploy `WorD_v3.3_achievements` using the existing Render service and environment variables. Back up your Supabase `word_state` row before upgrading, as the first account access may grant permanent retroactive XP rewards. No SQL or environment changes are required. Use the two upload batches, merging both at the repository root before changing the Render root directory.

- 65 permanent achievements across seven categories and six rarities, totaling 154,350 one-time XP. Multiple threshold achievements can unlock together, including the two separately named 45-letter achievements. They award XP only, never RP. The 500 XP recurring perfect-week reward is unchanged.
- In Original Mode, sign into a Google-linked account and open Profile → Achievements. Filter by category or completion, track progress, preview exclusive rewards, equip unlocked rewards, and inspect other players' unlocked achievements. Ten secret requirements are not sent to clients before earning them.
- Five exclusive rewards: The Undefeated title, Temporal Rift animated frame, Omniscience animated emblem, Beyond the Abyss animated background and The Absolute animated banner. These are granted by achievement, not by level, and can be equipped from the achievement collection; existing normal-level cosmetics stay separate. Reduced-motion and animation settings apply.
- Rewards are evaluated by the server and persisted in the existing account state. The client has no grant-achievement endpoint. Signed-in Original Mode submissions count when a round settles; actual accepted words and their individual server receipt times are tracked. The unique-word collection is capped at 10,000 for this milestone system, not a complete My Lexicon feature. Scientific terms use a curated 333-entry dictionary-validated list. At most 512 accepted submissions per player per round are tracked for achievements.
- Backfill: existing ranked wins/current ranked streak, longest word, fastest answer, peak RP, saved recent distinct words (up to 250), and retained Daily Challenge completions/perfect weeks count where available. Old statistics cannot recover complete match history, arena-specific wins, per-submission timing/word-length pairs, previous highest ranked streaks, historical bonus eligibility, or past Omega ownership, so those unavailable achievements begin tracking on this release. Existing unlocked achievements are not revoked after demotion.
- New competitive/arena match achievements require naturally completed Ranked matches among distinct signed-in accounts; forfeits and moderation cancellations do not count. Private Ranked matches against the same opponent are eligible for those achievements only five times per UTC day per account; this limits repeated-pair achievement farming but does not change RP, prevent collusion completely, or constitute full bot detection. Completion-count achievements require naturally finished matches; guests and Kids Mode earn no achievement XP. First-answer achievements require actual multiplayer Classic/Duel speed bonuses. All-zero naturally completed matches can earn the one-time Absolute Zero achievement. Rank milestones use peak RP; Omega requires actually holding unique #1.
- All 53 automated tests pass (including authenticated HTTP integration and simulated cloud persistence); browser navigation was blocked by the testing environment, so verify the live UI after deploying.

## v3.3.1 — Achievement XP rebalance
Back up the Supabase word_state row before deploying. All 65 achievement rewards are now 20% of v3.3 (30,870 XP total). On startup, the server adjusts recorded achievement grants and subtracts only their excess XP. The recorded amounts are rewritten, making repeat startups safe. Already equipped level cosmetics that would become locked are permanently preserved, including when unequipped; other above-level cosmetics are locked until earned again. This policy applies equally to every registered player. Achievement cosmetics, ordinary gameplay XP, weekly rewards, RP and achievement dates remain unchanged. No new database table or environment variable. Do not roll back to v3.3 after migration; older code would award the old amounts for future unlocks.

## v3.3.2 — Competitive Fairness & Secret Rewards

- Ranked outright wins in all five rounds of a naturally completed match earn a +5 base RP Dominance bonus. It stacks with the existing streak and underdog bonuses; the selected format multiplier applies to the total (maximum base +45, Hyper +135). Ties, forfeits, incomplete matches and moderation cancellations do not earn Dominance. Last-place and forfeit penalties are unchanged.
- Giant Slayer retains the original five-major-rank upset condition and now also accepts 25 flawless achievement-eligible Ranked wins while the unique global RP leader immediately before settlement. Untouchable awards 750 XP and The Apex title for 50 achievement-eligible wins under the same leadership condition. Tied leaders and zero-RP accounts do not qualify. The new counters begin in this release, with the existing private Ranked anti-boosting cap (five eligible matches per opponent per UTC day).
- Ultimate Risk accepts +120 RP or more in an eligible Hyper match. All existing rewards, records, XP rebalance and preserved cosmetics remain unchanged.
- Each secret achievement now grants its own exclusive title in addition to existing XP. Prior unlock records confer the corresponding title immediately without awarding XP again. Secret reward names are omitted from the private account response until unlocked; public source code is not secret.
- The Titles selector and title collection show a separate Achievement titles group. Visible achievement titles can be previewed as locked; secret titles appear only after discovery. The server authorizes equipping based on the account's unlock ledger. No database SQL or environment variable changes.
- Deploy both upload batches to the same `WorD_v3.3.2_competitive` folder, then switch Render's root directory. Back up cloud data before deploying. Existing tests plus dedicated fairness and reward tests are included.

## v4.0.0 — Fortune & Rewards

- Sign in to Original Mode and open **Fortune & Rewards** on the homepage. Four instant Surprise Box types (one draw) and six arena Champion Box types (three draws). No payments or trading.
- Champion timers: Relaxed 30m, Tactical 1h, Standard 2h, Rapid 4h, Blitz 8h, Hyper 12h. Start an unlock manually. Timer timestamps persist while offline; ready boxes do not expire. Four slots, five during Fortune’s Vault; excess boxes are kept after expiry. Parallel Universe permits two simultaneous unlocks for 24h; already started timers continue.
- Earn Common for a newly completed daily, Common for five qualifying multiplayer matches per UTC day, Epic for a newly completed perfect week, Rare for first new major rank, Epic/Legendary for new Mythic/Divine unlocks. Prior earned achievements/dailies are not retroactive box grants. Each outright, naturally completed authenticated Ranked victory earns a Champion Box if eligible and space is available. Five per UTC day, maximum three against the same opponent. No reward for forfeits or cancelled matches.
- Rarity odds and reward-type odds are shown in inventory. Common reward types are 80% XP and 20% unlock cards (there are no Common gameplay cards); all other planned odds unchanged. Eligible items inside a rarity/type pool are uniform. Duplicate cosmetic compensation is 25/50/100 XP.
- 18 cards, 22 cosmetics. Time effects and RP shields are server-side; no XP multiplier applies to achievements, weekly bonus or direct box grants. RP shields apply only to completed authenticated Ranked losses, max two protected losses per UTC week, no forfeits. One-match cards are reserved at match start; abandoned games do not refund them. Triple Ascension credits the extra gameplay XP only on natural completion. Temporal Acceleration halves remaining unlock time. Cosmetic Pass permits a 24h trial of one locked level item.
- Reward opening saves all rewards before showing a rarity-colored, sequential spinning card reveal. Opening visuals use original SVG/CSS; sounds are synthesized. Skip and reduced-motion support.
- Brighter Solo Practice button; completed Daily Challenge button disabled/greyed until next UTC day (Kids Mode daily behaviour unchanged). All existing 66 achievements, 94 crests and existing account data remain. No SQL/env changes. Back up cloud state before deploy.
- Deploy both upload batches under `WorD_v4.0.0_fortune`, then update Render Root Directory.

## v4.1.0 — Competitive Integrity

- In the owner-only Admin Dashboard, open **Ranked Match History**. Search by serial, nickname, account ID, arena, status or room code. Thirty records per page; click a match serial to see participants, placement, score, actual RP before/delta/after, bonuses, forfeits, Champion Box ID, and expandable rounds with picks, accepted improving submissions and server-observed elapsed times. Serial numbers (`WD-00000001` etc.) are allocated at settlement or moderation cancellation, and shown to match participants at final results. New rematches receive distinct serials. No history backfill for earlier versions. Active unfinished rounds are in memory until a match is settled or explicitly cancelled; server crashes can lose unfinished matches.
- RP corrections require a completed, fully verified Ranked match, no owner participation, no active games/queues for participants, at least one confirmed offender and one innocent participant, a server-generated preview, confirmation and a 5–240 character evidence reason. One correction per match. Offenders lose no more than their original positive RP gain and cannot go below zero; uncollectable amounts are logged, not added as debt. Innocent players recover only their actual negative RP delta (after protection/floor), retaining positive gains. No manual RP entry, hypothetical winner awards or automatic cheating detection. Times alone do not prove cheating. If a participant is the owner, corrections are disabled entirely; independent review is not implemented in this release.
- Correction record includes original match, reviewer, reason, time and actual before/after RP, plus any shortfall. The correction and rating updates are saved together in the same optimistic-revision cloud snapshot. A matching unopened Champion Box is revoked from a confirmed offender. Already-opened boxes are flagged for manual review; XP, earned achievements, peak rank, previously awarded cosmetics and consumed cards are not automatically reversed. Affected signed-in players see their own last 20 correction notices under their account panel. Full match and correction records are retained in the journal. No deletion/edit endpoint for match records or corrections.
- The existing Supabase schema and Render environment variables remain unchanged. A private reserved metadata key (`__word_ranked_integrity_v1`) in the existing `word_state.profiles` JSON snapshot stores the journal, separate from in-memory player profiles. **Back up Supabase before deploying. Do not downgrade to pre-4.1 code after recording matches:** older servers do not understand the reserved key. As usage grows, migrate to separate append-only match and RP transaction tables; the snapshot is not designed for indefinitely large competitive history, and database owners can still directly modify stored data. The privacy page explains the new retention and access rules.
- Upload both batches at the repository root under `WorD_v4.1.0_integrity`, then set Render Root Directory to that exact folder. All 4.0.0 features retained.

## v4.1.1 — Fortune Polish

- All inventory chest lids gently hover. Opening an earned box charges its glow, lifts the lid, launches one or three identical face-down cards, then enables the existing sequential rarity reveals. Reduced motion skips the launch sequence; reveal-all and closing still work. Reward results are saved before animation, as before.
- Effect card inventory supports combined type, usage, rarity and ownership filters, a count and clear filters. Selection survives inventory refreshes during the current page session.
- UI-only release: no changes to reward odds, server logic, accounts, RP, XP, data schema or integrity records. Deploy both batches under `WorD_v4.1.1_fortune_polish`.

## v4.3.0 — Home Hub

The homepage is now a button-first hub, with a compact player summary and dedicated Play, Solo Practice, Daily Challenge, Profile, Cosmetics, Rewards, Social, and Settings screens. Rewards and social features have their own submenus. Ranked matchmaking is separate from the rank journey and leaderboard; private room invitations open the room screen. Account and admin tools remain accessible from Profile. No server economy or permission changes. Original and Kids modes preserve their existing restrictions. Existing game controls are moved, not duplicated.

## v4.3.1 — Animated Glow Effects

Ambient rank-colored crest and box sparkles; continuous chest-to-card launch, eased rarity spins and sequential card handoffs. Existing motion settings and the optional manual skip remain available. No reward or game logic changes.

## v4.3.2 — Notifications & Room Invitations

- Home Hub badges show claimable gifts/openable boxes, pending friend requests and room invitations, unread community and administrator messages, and newly unlocked achievements/cosmetics. Read receipts are account-scoped in browser storage, not synced across devices; existing achievement/cosmetic ownership is the initial baseline. Summary polling runs every five seconds while the signed-in player is on a visible Original Mode home page.
- Hosts of Original private Casual and private Ranked lobbies can invite registered mutual friends. Invitations expire after five minutes, are single-use and server-memory-only; a room closure, host departure, friendship removal, or restart invalidates them. Acceptance uses the normal join route with server-side recipient, capacity, lobby and Ranked assignment checks. No forced room changes. Rate limit: five sends per minute, twenty pending invitations per recipient.
- Brighter drifting chest particles and aura, including Home Hub Rewards and Boxes & Cards artwork. Reduced-motion preferences still respected. No reward, RP, XP or database schema changes.
