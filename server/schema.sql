-- one row per 0.25-degree square; ver goes up when something a user can see changes in it
CREATE TABLE IF NOT EXISTS cell (c TEXT PRIMARY KEY, ver INTEGER NOT NULL DEFAULT 0);
-- masjids that have (or had) shared times. pub = the ready-made JSON the app reads; rev = guards against two votes at once; dirty = to be counted again
CREATE TABLE IF NOT EXISTS masjid (id TEXT PRIMARY KEY, c TEXT NOT NULL, n TEXT, la REAL, lo REAL, tz TEXT, lock INTEGER NOT NULL DEFAULT 0, ver INTEGER NOT NULL DEFAULT 0, pub TEXT NOT NULL DEFAULT '{}', rev INTEGER NOT NULL DEFAULT 0, dirty INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS masjid_c ON masjid (c, ver);
-- phones: a random ID, nothing about the person; at = last used. Never deleted (owner, 2026-12-23). bans = how many times banned, until = end of the ban (0 = none, -1 = for good); hold = no votes until then (24 h after a backup with this ID was restored)
CREATE TABLE IF NOT EXISTS dev (d TEXT PRIMARY KEY, at INTEGER NOT NULL, bans INTEGER NOT NULL DEFAULT 0, until INTEGER NOT NULL DEFAULT 0, hold INTEGER NOT NULL DEFAULT 0);
-- one vote per phone per prayer, deleted after 60 days. f = when this phone first gave this time, at = last time. v = minutes after midnight on the masjid's clock (maghrib: minutes after sunset).. net = scrambled network
CREATE TABLE IF NOT EXISTS vote (m TEXT NOT NULL, p TEXT NOT NULL, d TEXT NOT NULL, v INTEGER NOT NULL, f INTEGER NOT NULL, at INTEGER NOT NULL, net TEXT NOT NULL, PRIMARY KEY (m, p, d));
CREATE INDEX IF NOT EXISTS vote_d ON vote (d, at);
CREATE INDEX IF NOT EXISTS vote_at ON vote (at);
-- every confirmation, newest last (the newest row of a prayer is the confirmed time; deleting it brings back the one before). by = the phones that confirmed it (replaced by x after 60 days, or when a phone deletes its data)
CREATE TABLE IF NOT EXISTS conf (id INTEGER PRIMARY KEY AUTOINCREMENT, m TEXT NOT NULL, p TEXT NOT NULL, v INTEGER NOT NULL, at INTEGER NOT NULL, by TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS conf_m ON conf (m, p, id);
-- daily counters (phone or network)
CREATE TABLE IF NOT EXISTS used (k TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (k, day));
