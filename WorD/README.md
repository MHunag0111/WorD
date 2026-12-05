# WorD
A dependency-free Node.js multiplayer word game for 2–4 players.

## Run locally
Install Node.js 18 or newer. Unzip, open Terminal in this folder and run `npm start`. Open http://localhost:3000. For a local test, use a second browser or private window. For friends on the same Wi-Fi, use your computer's LAN IP instead of localhost; allow incoming connections if prompted.

## Publish online
Deploy this folder as a single Node web service on a host that supports Node.js (e.g. Render). Upload the folder to a Git repository, connect it to the hosting service, set the build command to `npm install` and start command to `npm start`. The server uses the host's PORT environment variable. Open the public HTTPS URL, create a room, and copy the invite link to your friends. A hosting account and deployment are required; no public service is provisioned by this ZIP. Use one server instance, as game state lives in memory. Restarting the service clears rooms. Rooms expire after two hours of inactivity; disconnected players can refresh the same tab to reconnect, but there is no host migration or player removal in this version.

## Rules
Each player secretly locks one A–Z letter. All letters reveal once everyone is ready. A 30-second round begins. A valid English word must use two selected letter occurrences at its endpoints and all remaining occurrences in its interior. Extra letters are allowed. Each player can improve their word until time runs out. The longest valid word they submitted earns one point per letter, plus five points if they were first to submit any valid answer. Strict majority vote can end a round early before any valid word is found. The host advances rounds or resets the scores. Play as many rounds as desired.

The bundled 82,516-word English dictionary is derived from the installed US Hunspell/SCOWL dictionary and CMU pronunciation dictionary, filtered for lowercase alphabetic words accepted by Hunspell. It is not exhaustive and may accept obscure words or reject some legitimate inflections. See included licenses. No internet dictionary lookup is required.

Run `npm test` to test rule matching and multiplayer API flow.
