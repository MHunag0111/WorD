# WorD 5.4.1 / CheM 0.3.1 — Laboratory Interface

Deploy this folder (`WorD_v5.4.1_chem_interface`) in the existing Render service. Build `npm install`, start `npm start`. No SQL migration. Back up your existing database before deployment. The original routes `/` and `/chem` remain available with no new configuration.

## Optional: CheM as its own website
1. Obtain a domain or subdomain you control, such as `chem.example.com` (example only).
2. Add it under **Settings > Custom Domains** in the existing Render web service. Follow Render's DNS records and verification instructions. Keep the existing `onrender.com` domain enabled.
3. Set `CHEM_SITE_ORIGIN=https://chem.example.com` in the existing service environment. Optionally set `WORD_SITE_ORIGIN=https://word-p3p5.onrender.com` (the default). Values must be HTTPS origins without paths, query strings or fragments. Once redeployed, the CheM hostname's root `/` serves CheM; the original hostname's root serves WorD. The WorD footer links to CheM's new origin. CheM's WorD links on its dedicated origin point to the configured WorD origin.
4. In Google Cloud Console, add the new CheM HTTPS origin to the **Authorized JavaScript origins** of the same existing OAuth web client. Complete any required domain/consent-screen verification. Do not replace the client ID or session secret. Keep the existing WorD origin. CheM now has its own Google sign-in button using the same server-side identity verification.
5. Open CheM's new address and sign in with the same Google account. All linked account data stays in the original database and both games have separate XP/RP/collections. Cookies remain host-only and secure: a new hostname may require one additional sign-in, and signing out on one hostname does not clear the other hostname's cookie. No tokens are transferred in links. Existing `/chem` continues to work with the original session.
6. Verify that both URLs, Google login, friend lists, existing progress and a gameplay round work. Do not create a second state-writing Render service; both hosts must use the same backend instance and state writer.

References: https://render.com/docs/custom-domains and https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid

## Interface changes
Rounded gradient panels, compact player stats, segmented navigation, visual chemistry-mode/competitive-format/intensity cards, and matching game buttons and gallery cards. Existing game rules, cosmetic unlocks and account fields are unchanged. The new interface retains CheM's teal identity and equipped laboratory accent. Direct Google sign-in reuses existing server routes. Production OAuth/DNS still need verification.
