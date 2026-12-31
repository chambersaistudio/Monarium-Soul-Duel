# Player accounts and cloud saves

One Chambers AI Studio account for every game. Sign-in (Google, e-mail, later Apple) is Clerk's; the game only learns the account's number.

| Address | What |
| --- | --- |
| `accounts.chambersaistudio.com` | Clerk's sign-in pages for the studio's games |
| `monarium.chambersaistudio.com` | the game |
| `games.chambersaistudio.com` | later: a page with every game |

Director OS has its own Clerk application on `app.chambersaistudio.com`. Keep the two apart.

## Switching it on

1. Clerk: a new application, "Chambers AI Studio", with Google and e-mail. For production, its domain is `chambersaistudio.com`; Clerk shows five DNS records to add on Vercel.
2. Vercel (`monarium-soul-duel`): `VITE_CLERK_PUBLISHABLE_KEY`, then a new build.
3. Railway (`Monarium-Soul-Duel`): `CLERK_PUBLISHABLE_KEY`, the same value.

Both use the publishable key, which is public. **The secret key is not needed anywhere.** Without the key nothing is loaded and everybody plays as a guest.

## How it works

- `v2/account.js` loads Clerk, `v2/account-view.js` draws the sheets, `v2/cloud-sync.js` has the rules (no screen, no network, tested in `tools/cloud-saves.test.ts`).
- `server/src/session.ts` checks the session token; `server/src/routes/players.ts` keeps the player's name and four save slots, with the previous version of each.
- A guest's game goes into the account at the first sign-in.
- Every save has a revision. If two devices played the same slot, nothing is overwritten: the title screen asks, and can keep both.
- A different person signing in on the same device never gets the other one's game. Signing out clears only what is safely online.
- The game is uploaded 12 seconds after it saved, and when the page is left. Without a connection it keeps playing and catches up.
- Clerk is loaded from its own address as two files, `clerk-js@6` and `ui@1`. New Clerk applications refuse sign-ups from version 5.
- Since Dec 30, 2026 the game runs on the test instance of the "Monarium" application (Google, Twitch, e-mail; at most 100 people). Its accounts do not move to a live instance.
- `v2/account-door.js` is the sign-in screen: a full page that only its X closes. Its step is in the address and kept on the device for 20 minutes, so leaving for an e-mail code, or a phone dropping the page, comes back to the same step without a new code.
