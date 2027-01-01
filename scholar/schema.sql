-- one row per invited scholar. gen goes up when their link is replaced (the old link then stops working); show = the app may name them
CREATE TABLE IF NOT EXISTS person (id TEXT PRIMARY KEY, name TEXT NOT NULL, gen INTEGER NOT NULL DEFAULT 1, off INTEGER NOT NULL DEFAULT 0, show INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
-- one row per scholar and question (A3) or hadith of a question (A3/4519). m = ok | fix | wrong | ''; c = comment; an answer taken back stays as an empty row; v = goes up with every change, so a page asks only for what is new
CREATE TABLE IF NOT EXISTS answer (q TEXT NOT NULL, p TEXT NOT NULL, m TEXT NOT NULL DEFAULT '', c TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, v INTEGER NOT NULL, PRIMARY KEY (q, p));
CREATE UNIQUE INDEX IF NOT EXISTS answer_v ON answer (v);
-- counters of a day: wrong owner passwords per network (scrambled), changes per scholar
CREATE TABLE IF NOT EXISTS hit (k TEXT NOT NULL, d INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (k, d));
