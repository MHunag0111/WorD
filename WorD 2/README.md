# WorD v1.1 — Full gameplay update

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
