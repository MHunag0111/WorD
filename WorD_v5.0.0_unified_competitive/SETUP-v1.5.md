# WorD v1.5 — Accounts & Cosmetics

## What changed
- Google Identity Services sign-in with server-side ID token verification via `google-auth-library`, a signed login nonce and HttpOnly/Secure/SameSite session cookie.
- Server-calculated XP, round/match stats, vocabulary history, daily bests, RP and equipped cosmetic selections saved in Supabase. Guests can still play and retain local progress. Guest rankings are also persisted once the database is configured.
- Tile materials, profile emblems (vector symbols, monograms or emoji), frames, banners, titles, backgrounds and celebration palettes. Account cosmetic choices are checked against server XP. Signed-in emblems/frames appear in the game leaderboard.
- All modes, stacked modifiers, rank crests, private Casual/Ranked rooms and public matchmaking retained.

## Before deploying: preserve what you can
Do not delete the current site or change its URL. The old browser's `word-profile-14` and cosmetic keys are unchanged. They remain available in guest mode. Old guest XP and statistics are not automatically copied into the new account because the client-side values cannot be verified. On first Google sign-in, an existing *server-side* guest rank record may transfer if its browser token still works and it is not assigned to a ranked room; this cannot restore RP already lost in a Render restart. The new database initially has no records. If you already configured RANK_DATA_FILE on a persistent disk, back it up and arrange migration before switching to Supabase; the application does not automatically overwrite or import a database from the local file. Do not test redeploy during active matches.

## A. Create a Supabase database (browser only)
1. Open https://supabase.com/dashboard and create a project. Store the database password securely. No need to use it in this app.
2. In the SQL Editor, create a new query and paste the entire `database.sql` file from this folder, then run it. It creates one private state table with RLS enabled and no anonymous or authenticated user access. It is safe to rerun.
3. Find your project URL (`https://<project-ref>.supabase.co`) in Connect / project settings. Under API Keys, obtain a **secret key** (`sb_secret_...`), or the legacy `service_role` key if that is what your project provides. Never paste this secret into GitHub, client JS, a chat, a screenshot, or a public page. It goes only in Render's environment settings.
4. The database snapshot uses one row with revision checks to prevent silently overwriting another server's writes. This is intended for a small single-instance game. No horizontal scaling; schedule deploys when no games are running. If a revision conflict occurs, restart the service to reload the current database rather than overriding it. If the database is unreachable at startup, startup fails instead of silently starting an empty ranking system. Transient writes are retried by the server; interrupted unsaved data and active room state are not guaranteed to survive a crash. Free projects can pause or be subject to usage limits. Export backups periodically.

## B. Configure Google Sign-In
1. Open https://console.cloud.google.com/ and create/select a project for WorD. Open Google Auth Platform (or APIs & Services > OAuth consent screen).
2. Configure Branding, Audience and Data Access. Use External audience for friends outside your organization (if your account permits it), and add test users while in Testing. Set the app name to WorD, provide your own support/contact information, and use only basic sign-in scopes. School-managed accounts may restrict this; use an account that is permitted to create an OAuth app. Review Google's requirements before making the app public. A starter privacy page is served at `/privacy`; supply your contact and review it before public release. Google may require domain/brand verification or additional configuration depending on the audience.
3. Open Clients > Create client > Web application. Add this exact **Authorized JavaScript origin**: `https://word-p3p5.onrender.com` (no trailing slash or path). If your actual URL is different, use the exact actual origin. The app uses the Google-rendered sign-in button and JavaScript credential callback; no OAuth redirect URI or client secret is needed for this flow.
4. Copy the Web client ID (ends in `.apps.googleusercontent.com`). The client ID is public, but never share any Google client secret. Google handles user credentials; the app receives and verifies an ID token, not the password.

## C. Deploy on existing Render service
Upload the extracted `WorD_v1.5_profiles` folder to the existing GitHub repository root. Keep the `public/ranks/` assets and SQL file. In Render, open the existing web service and set Environment variables:

| Key | Value |
|---|---|
| SUPABASE_URL | Supabase HTTPS project URL |
| SUPABASE_SECRET_KEY | Supabase server-only secret key |
| GOOGLE_CLIENT_ID | Web OAuth client ID |
| SESSION_SECRET | Strong random value, at least 32 characters (generate with a trusted password manager or Render's secret generator if available). Keep it unchanged across deployments. |

If using a legacy service_role key it can go in SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY, not both. Do not set these keys in a committed `.env` file. Keep a secure backup of SESSION_SECRET. Leave build command `npm install`, start command `npm start`, runtime Node, instance count one. Set Root Directory to `WorD_v1.5_profiles` and deploy the latest commit. Guest-only mode is supported without any cloud variables; **sign-in and database persistence will not work until configured**. If setting only some of the cloud variables, correct the configuration before deploying.

## D. Verify deployment
- Open the current website; check footer version 1.5.1.
- Sign in using a permitted Google test user, after entering a public nickname. The account profile and Google sign-in status should appear. The first Google account record starts with zero verified XP; guest XP stays separate.
- Play a short solo or multiplayer match and confirm the account XP increases; equip a permitted cosmetic. Sign out and back in, then test with another browser using the same Google account. Check the same XP, stats and rank.
- Redeploy when no one is playing. Confirm account stats, RP and equipped cosmetics survive the restart. A fresh room is required after restart.
- Test private ranked matches with separate Google accounts. Google sign-in does not stop collusion or repeat-opponent boosting. The game remains a small-community prototype, not a production anti-cheat service.

## Local tests
`npm test` runs seven tests, including mocked Google verification and Supabase REST storage. The real Google verification library is invoked only in configured sign-in; real Google credentials and Supabase were not available in the development environment. The external sign-in, hosted database, package installation on Render and full browser flow must be verified after configuration. Guests can continue playing without Google. Node 18+ is required on the hosting server, not on the player's computer.

Official documentation: https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid ; https://developers.google.com/identity/gsi/web/guides/verify-google-id-token ; https://supabase.com/docs/guides/getting-started/api-keys ; https://supabase.com/docs/guides/api .

## v1.5.1 public profiles and earned crests
Click a player name in a room or on the server ranked leaderboard to inspect their public statistics. Google account lifetime aggregate statistics are server-verified. Guest lifetime XP remains local; other players can only see match statistics and available ranked records. Email, credentials, internal identity keys, daily scores and private vocabulary history are excluded. Earned rank crests can be selected in the avatar picker. The server remembers peak RP from this release onward, and existing profiles unlock crests through their current RP. Omega is selectable only while currently eligible. All existing database fields and storage keys remain compatible; preserve your Render environment variables.
