# Shared jamāʿat times: the service

A small Cloudflare Worker (free plan) with a D1 database. The app (Mosque Finder) reads and votes; the owner looks after it at `/admin`.
It is separate from the app's own site: if it stops, the app keeps showing the times saved on each phone.

## Rules (`RULES` in `src/worker.js`)

- Votes only from the installed app (the app says so itself, like the 1 km check); everyone can see the times.
- Prayers: the five, Jumuʿah and an optional second Jumuʿah (`jumuah2`, always later than the first). A second Jumuʿah needs 5 votes to be confirmed, also the first time. “There is no second Jumuʿah here” is a vote too (value -1): 3 such votes remove an unconfirmed one, 5 a confirmed one; it can only be cast when someone claims a second Jumuʿah, and earlier votes are used up once it is removed.
- One vote per phone per prayer. Adding a time is the first vote.
- Confirmed at 3 votes from at least 2 networks, on 2 different days, at least 6 hours apart.
- To replace a confirmed time: 5 votes (same network and day rules), and 2 more than the confirmed time received since the new one appeared.
- Votes count for 60 days, then they and the scrambled network codes are deleted. A confirmed time stays; the app warns after 45 days without a check.
- Refused: times outside the prayer's time, masjids that are not in the app's list, more than 5 masjids in 24 hours per phone, 60 votes a day per phone, 30 new phones a day per network.
- 4 different times for one prayer in 24 hours, or a third change in 7 days, locks the masjid for a week, or until the owner unlocks it. A lock set by the owner stays.
- Restoring a backup that holds an ID pauses voting for 24 hours, for that ID and for the phone's own.
- Bans (given by the owner): 30 days, then 60, then 90, then for good. The app shows the end date. A ban given by mistake can be lifted and then does not count.
- Blocking a phone removes all its votes; a time that needed that phone to be confirmed goes back to the one before.

Votes for a time that has been replaced are used up: only new votes can contest the new time or bring the old one back.

The app marks a confirmed time “Contested” as soon as a different time has one vote.

Known limit: three real phones on different networks over two days can still confirm a wrong first time, and five can replace a confirmed one, and the 1 km check is done by the phone, so a modified app can skip it. The owner page is for undoing that.

## What is stored, and for how long

| What | Why | How long |
|---|---|---|
| Masjid, prayer, time | shown to everyone | confirmed: stays; suggestions: 60 days |
| Random ID (one per phone) | one vote per phone | never deleted, blocked or not. “Delete my votes” deletes only the votes. On the phone it survives Reset and is in the Backup file; only clearing the browser's storage removes it there |
| Who voted for what, and when | counting | 60 days; at once with “Delete my votes” (all, one masjid, or one prayer) |
| Scrambled network code (HMAC of the IP /24 or /48) | votes must come from 2 networks, daily limits | with the vote; daily counters 2 days |

Never stored: names, contacts, IP addresses, locations. Do not turn on Cloudflare's request logs (Workers Logs / Logpush): they would hold IP addresses. Cloudflare's own database recovery (Time Travel) reaches back 7 days on the free plan. The file from the owner page holds only confirmed times.

## First setup (once)

Done on 2026-12-23: the service runs at `https://jamat-times.quran-tajweed.workers.dev` in the owner's Cloudflare account (free plan), with the database in `wrangler.toml` and `SECRET` set; `JT_U` points to it. Checked there with 18 live tests, then all test data was deleted. `ADMIN_KEY` is set by the owner (Cloudflare → Workers & Pages → jamat-times → Settings → Variables and Secrets → Secret); without it `/admin` stays closed. To deploy a change: `npx wrangler deploy` (secrets are kept).

**Automatic deployment** (Cloudflare Workers Builds, connected to the GitHub repo by the owner): a merge to `main` that changes `server/` runs `npm test` and, only if every test passes, `npx wrangler deploy`. Settings: production branch `main`, root directory `/server`, build command `npm test`, deploy command `npx wrangler deploy`, watch path `server/*`, builds for other branches OFF (a branch must never reach the live database). A change in `schema.sql` is NOT applied by it: run that by hand first.

From zero, for a new account:

1. Make a free account at https://dash.cloudflare.com/sign-up and pick a `workers.dev` name when asked.
2. In this folder: `npm install`, then `npx wrangler login`.
3. `npx wrangler d1 create jamat-times`, and put the `database_id` it prints into `wrangler.toml`.
4. `npx wrangler d1 execute jamat-times --remote --file schema.sql`
5. Two secrets (never put them in the repo or in a chat):
   - `npx wrangler secret put SECRET`: a long random text (for example from `openssl rand -hex 32`). Changing it later makes every phone join again.
   - `npx wrangler secret put ADMIN_KEY`: your password for `/admin`, at least 12 characters.
6. `npx wrangler deploy`. It prints the address, like `https://jamat-times.<name>.workers.dev`.
7. In `src/js/mosques/shared-times.js` set `JT_U` to that address (no slash at the end), run `sh scripts/build.sh`, commit.

Optional robot check (Turnstile, free): make a widget for `quran-recitation-tajweed.netlify.app`, put its site key into `JT_TS` in the app and its secret with `npx wrangler secret put TURNSTILE`.
Set both or neither: with only the secret, no phone can join.

## Tests

`npm install && npm test` runs the real worker with a fresh local database and attacks it. The app side: `tests/regression/t117.py`.
`python3 server/test/e2e.py` (from the repo root, after `sh scripts/build.sh`) plays the full journey: the real built app, the real service code, a fresh local database and about 17 simulated phones over 75 days, plus 100 at once. None of these tests touch the live service. **Never put test data in the live database.**
