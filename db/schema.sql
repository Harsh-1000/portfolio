-- D1 database "harsh-portfolio-mail" (binding DB). One table: every rate-limit hit, keyed by a SHA-256 of kind+value.
-- Reconstructed from the queries in lib/guard.js. Apply once with:
--   npx wrangler d1 execute harsh-portfolio-mail --remote --file=db/schema.sql
CREATE TABLE IF NOT EXISTS hits (k TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS hits_k_ts ON hits (k, ts);
