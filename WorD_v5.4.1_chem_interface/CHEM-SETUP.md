For the current interface release and optional dedicated domain, see CHEM-WEBSITE.md.

# WorD 5.4.0 + CheM 0.3.0 (Genesis Singularity)

See CHEM-DYNAMIC.md for the dynamic engine and Pioneer reward update.

## Deploy both games together
Use one Render service and one existing WorD repository. Replace/upload the entire new folder (all ZIP parts share the same root). Set Render Root Directory to `WorD_v5.4.1_chem_interface`, build command `npm install`, start command `npm start`. Keep the existing GOOGLE_CLIENT_ID, SESSION_SECRET and Supabase environment settings. The existing database.sql is unchanged; no migration is required for existing installations. Back up the database before deploying, as with any major release. Do not run two live writers against the same WorD state row; stop the old service or redeploy the existing service instead of creating a second writer.

WorD remains at `/`; CheM is at `/chem`. Both link to each other in their footer, and CheM also links to WorD in its header. Sign in to WorD using your normal Google account, then open CheM. The same first-party HttpOnly session cookie is used; CheM stores its own state in a `chem` field on the existing Google account record. Nickname and identity are shared. XP, RP, molecule archive, element unlocks and reward cosmetics are independent. Signing out on WorD signs out both on subsequent requests. Do not change the existing Google client ID or session secret merely to deploy this release. There is no second account to merge; guest CheM progress is temporary server memory and is not imported into an account.

## Included in this expansion
- 229 curated catalog entries, retaining original IDs 1–86. RDKit-generated coordinates and formulas, validated against the Node graph engine; not independently reviewed by a chemistry specialist. Six complexity-based rarity tiers, archive previews, and eleven earned achievement badges. No rarity scoring bonuses.
- Original three modes plus 10 stereochemistry and 12 reaction/bonding knowledge questions. E/Z diagrams, R/S priority questions, SN1/SN2/E2 concepts, resonance and hybridization. Full stereochemical graph matching, arrow drawing and automatic arbitrary IUPAC naming are not implemented. Multiple valid Kekulé bond assignments for catalog aromatic compounds are accepted.
- 118-element periodic table reference, 13 supported neutral-valence atoms (H,C,N,O,F,Cl,Br,I,S,B,P,Si,Se). Starter elements H,C,N,O; solve matching catalog compounds to unlock others permanently for free-build lab. Remaining 105 elements are marked future, not falsely advertised as unlockable. No ionic/coordination chemistry or charge editor.
- Original private casual 2–4 and Ranked 1v1; 2v2 Research Teams and 1v2 Professor in private/public formats. Team scoring combines scores, five rounds. Professor starts at 60 HP per side, each correct score deals rounded score/10 damage; professor receives 1.5× damage multiplier. Simultaneous damage, no round cap; both sides zero = draw. Private host is professor; public assignment random. HP transitions in UI.
- Ranked intensities adjust mode timers and RP, with standard as previous default. Base RP: original +30/-15; team +20/-10; professor +40/-27; challengers +27/-13. Multipliers 0.5/0.75/1/1.5/2/3; rounded magnitudes and zero floor. Daily per-opponent cap preserved for decisive matches. Ranked difficulty remains <=2. Cancellation/disconnect handling still experimental; no full anti-cheat or production rating audit.
- Shared friend list with CheM stats, authorized through existing reciprocal WorD friendships. Manage friendships in WorD. Three animated lab accents, eight total cosmetics; reduced motion respected. Boxes include Mythic (0.5%), Legendary (4.5%), Epic (9%), Rare (18%), Uncommon (25%), Common (43%). Original skins retained. Duplicate reward 25 XP. Achievements currently badges, not new reward items.
- Shared session/account architecture unchanged; no schema changes. WorD remains independent.

## Verify
`npm test` (Node 18+). Local guest play: `npm start` then visit `http://localhost:3000/chem`. Google sign-in and live Supabase persistence need existing production credentials and HTTPS and were not exercised in the local tests.
